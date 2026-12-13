# Veraj: E-Commerce Backend API

A RESTful E-Commerce API built with **Node.js**, **Express.js** (ES Modules) and **MongoDB**. Customers can sign up, browse products, build a cart, place orders and pay online with **Paystack**. Admins can manage users, products, categories and orders. Product and category images are stored on **Cloudinary**.

## Tech Stack

- Node.js (version **20.11 or newer**, because the code uses `import.meta.dirname`)
- Express.js 5
- MongoDB with Mongoose 9
- JSON Web Tokens (jsonwebtoken) and bcrypt for login and passwords
- Paystack for payments
- Cloudinary and Multer for image uploads
- Nodemailer for emails
- dotenv (environment settings), morgan (request logging), validator and slugify
- Nodemon for development

## Installation and Running

1. Clone the repository:

    ```bash
    git clone https://github.com/vincentshalom/Veraj.git
    cd Veraj
    ```

2. Install the packages:

    ```bash
    npm install
    ```

3. Create a file named `config.env` in the project root (keep it out of Git):

    ```
    PORT=8000
    NODE_ENV=development

    DB_URL=mongodb+srv://<user>:<db_password>@cluster.mongodb.net/veraj
    
    CLIENT_URL=http://localhost:3000
    ```

    Always set `PORT`. If you skip it the server starts on port 300.

4. Start the server:

    ```bash
    npm start
    ```

5. You should see `MongoDB connected` and `Server connection successful`. The API is at `http://localhost:8000/api/v1`. Open that address in Postman to run the health check.

`NODE_ENV=production` hides error stack traces from API responses. Leave it as `development` while testing.

`server.js` loads `dns-test.js` first, which makes Node use Google DNS (8.8.8.8 and 8.8.4.4). This helps when your network's DNS cannot reach the database.


## Features

- Sign up and log in with hashed passwords (bcrypt) and JWT tokens
- Two roles, `user` and `admin`, checked on every protected route
- Strong password rule: 8 to 64 characters with an uppercase letter, a lowercase letter, a number and a symbol
- Old tokens stop working after a password change
- Public product list with filtering, sorting, field selection and pagination
- Categories with an optional parent category and an automatic slug
- A shopping cart for each user
- Orders with a delivery address. The server works out the total price from the product prices
- Paystack payments: start a payment, verify it, and receive signed webhook events. Amount and currency (NGN) are checked before an order is marked as paid
- Image upload to Cloudinary (JPEG, PNG or WebP, up to 5 MB). The old image is removed when it is replaced
- Admin tools for users, products, categories and orders
- Health check that reports server and database status
- Clear error messages, with stack traces only in development

## Endpoints

Base URL: `http://localhost:8000/api/v1`

The **Access** column shows who can use a route. Routes marked **User** or **Admin** need a token from the login response, sent in this header:

```
Authorization: Bearer <your-token>
```

### Health

| Method | URL | Access | Description                | Success |
| ------ | --- | ------ | -------------------------- | ------- |
| GET    | `/` | Public | Server and database status | 200     |

### Authentication

| Method | URL                           | Access | Description                               | Success |
| ------ | ----------------------------- | ------ | ----------------------------------------- | ------- |
| POST   | `/auth/signup`                | Public | Create an account and get a token         | 201     |
| POST   | `/auth/login`                 | Public | Log in and get a token                    | 200     |
| POST   | `/auth/forgot-password`       | Public | Email a password reset link               | 200     |
| POST   | `/auth/reset-password/:token` | Public | Set a new password with the emailed token | 200     |

### Users

| Method | URL         | Access | Description                                | Success |
| ------ | ----------- | ------ | ------------------------------------------ | ------- |
| PATCH  | `/users/me` | User   | Update your first name, last name or email | 201     |

### Products and categories

| Method | URL                      | Access | Description                                 | Success |
| ------ | ------------------------ | ------ | ------------------------------------------- | ------- |
| GET    | `/products`              | Public | List products (supports filters, see below) | 200     |
| GET    | `/products/:id`          | Public | Get one product                             | 200     |
| GET    | `/category/category`     | User   | List all categories                         | 200     |
| GET    | `/category/category/:id` | User   | Get one category                            | 200     |

The product list accepts these query options:

| Option             | Example             | What it does                                                           |
| ------------------ | ------------------- | ---------------------------------------------------------------------- |
| Filter             | `price[gte]=50000`  | Filters by any field. Operators: `gt`, `gte`, `lt`, `lte`              |
| `sort`             | `sort=-price,name`  | Sorts results. A minus sign means high to low. Default is newest first |
| `fields`           | `fields=name,price` | Returns only the fields you list                                       |
| `page` and `limit` | `page=2&limit=10`   | Pagination. Default is page 1 with 10 products                         |

### Cart

| Method | URL                     | Access | Description                    | Success |
| ------ | ----------------------- | ------ | ------------------------------ | ------- |
| GET    | `/cart`                 | User   | View your cart                 | 200     |
| POST   | `/cart`                 | User   | Create your cart with items    | 201     |
| DELETE | `/cart`                 | User   | Delete your cart               | 200     |
| PATCH  | `/cart/item/:productId` | User   | Change the quantity of an item | 200     |
| DELETE | `/cart/item/:productId` | User   | Remove an item                 | 200     |

### Orders

| Method | URL                  | Access | Description                               | Success |
| ------ | -------------------- | ------ | ----------------------------------------- | ------- |
| POST   | `/orders`            | User   | Place an order                            | 201     |
| GET    | `/orders/:id`        | User   | View your orders                          | 200     |
| PATCH  | `/orders/:id/cancel` | User   | Cancel an order that is not yet confirmed | 200     |

### Payments

| Method | URL                             | Access   | Description                                               | Success |
| ------ | ------------------------------- | -------- | --------------------------------------------------------- | ------- |
| POST   | `/payments/:orderId/initialize` | User     | Start a Paystack payment for an order                     | 200     |
| GET    | `/payments/verify/:reference`   | User     | Check a payment with its reference                        | 200     |
| POST   | `/payments/webhook`             | Paystack | Receives payment events from Paystack (signature checked) | 200     |

### Admin

All admin routes need a token from an account with the `admin` role.

| Method | URL                        | Description                    | Success |
| ------ | -------------------------- | ------------------------------ | ------- |
| GET    | `/admin/users`             | List all users                 | 200     |
| POST   | `/admin/users`             | Create a user                  | 201     |
| GET    | `/admin/users/:id`         | Get one user                   | 200     |
| DELETE | `/admin/users/:id`         | Delete a user                  | 201     |
| GET    | `/admin/products`          | List products                  | 200     |
| POST   | `/admin/products`          | Create a product with an image | 201     |
| GET    | `/admin/products/:id`      | Get one product                | 200     |
| PATCH  | `/admin/products/:id`      | Update a product               | 200     |
| DELETE | `/admin/products/:id`      | Delete a product               | 200     |
| POST   | `/admin/category`          | Create a category              | 201     |
| GET    | `/admin/category/:id`      | Get one category               | 200     |
| PATCH  | `/admin/category/:id`      | Update a category              | 201     |
| DELETE | `/admin/category/:id`      | Delete a category              | 201     |
| GET    | `/admin/orders`            | List all orders                | 200     |
| GET    | `/admin/orders/:id`        | Get one order                  | 200     |
| PATCH  | `/admin/orders/:id/status` | Update an order's status       | 200     |
| GET    | `/admin/cart`              | View all carts                 | 200     |

### Request body for signing up (POST /auth/signup)

| Field       | Type   | Required | Rules                                                                                  |
| ----------- | ------ | -------- | -------------------------------------------------------------------------------------- |
| `firstName` | string | yes      | 2 to 64 characters                                                                     |
| `lastName`  | string | yes      | 2 to 64 characters                                                                     |
| `email`     | string | yes      | Valid email. Must not already be registered                                            |
| `password`  | string | yes      | 8 to 64 characters with an uppercase letter, a lowercase letter, a number and a symbol |
| `role`      | string | yes      | `user` or `admin`                                                                      |

### Request body for placing an order (POST /orders)

| Field     | Type   | Required | Rules                                                                                                |
| --------- | ------ | -------- | ---------------------------------------------------------------------------------------------------- |
| `items`   | array  | yes      | At least one item. Each item has a `product` (product id) and a `quantity` (whole number, 1 or more) |
| `address` | object | yes      | Must contain `state`, `city`, `localGovernment` and `houseNumber`, all as text                       |

### Request body for creating a product (POST /admin/products)

Sent as `multipart/form-data` because it includes an image.

| Field           | Type   | Required | Rules                               |
| --------------- | ------ | -------- | ----------------------------------- |
| `name`          | string | yes      | 2 to 100 characters. Must be unique |
| `description`   | string | yes      | Up to 2000 characters               |
| `price`         | number | yes      | 0 or more                           |
| `discountPrice` | number | no       | Must be lower than `price`          |
| `category`      | string | yes      | Id of an existing category          |
| `stock`         | number | yes      | 0 or more                           |
| image file      | file   | yes      | JPEG, PNG or WebP, up to 5 MB       |

### Example: sign up

`POST /api/v1/auth/signup`


Open the `authorizationUrl` to pay. After paying, call `GET /api/v1/payments/verify/<reference>`. Paystack also tells the server through the webhook, and either one marks the order as paid.

### How an order moves

| Field            | Values                                                         | Changed by                                    |
| ---------------- | -------------------------------------------------------------- | --------------------------------------------- |
| `status`         | `pending`, `confirmed`, `processing`, `cancelled`              | Payment confirmation, cancelling, or an admin |
| `paymentStatus`  | `pending`, `paid`, `failed`                                    | Payment verification or the webhook           |
| `deliveryStatus` | `pending`, `processing`, `confirmed`, `delivered`, `cancelled` | Cancelling or an admin                        |

A paid order becomes `confirmed`. Only orders that are not yet `confirmed` or `processing` can be cancelled.

### Status codes

| Code | Meaning               | Used when                                                    |
| ---- | --------------------- | ------------------------------------------------------------ |
| 200  | OK                    | A request succeeded                                          |
| 201  | Created               | Something was created (and by some update and delete routes) |
| 400  | Bad Request           | Missing or invalid input, or an action that is not allowed   |
| 401  | Unauthorized          | The role is not allowed, or a webhook signature is wrong     |
| 403  | Forbidden             | You tried to change another user's order                     |
| 404  | Not Found             | The record or the route does not exist                       |
| 409  | Conflict              | A product with the same name already exists                  |
| 500  | Internal Server Error | Unexpected server error                                      |
| 503  | Service Unavailable   | Health check: the database is disconnected                   |

### Error response format

```json
{
  "status": "fail",
  "message": "Fields must not be empty"
}
```

In development mode the response also contains an `error` field with the stack trace.

## Project Structure

```
Veraj/
├── data/
│   ├── categories.json          # sample categories
│   └── product.json             # sample products
├── postman/                     # Postman collections and environments
├── src/
│   ├── config/                  # cloudinary.js, dbConnection.js
│   ├── controllers/             # request handlers and global error handler
│   ├── middlewares/             # authentication, role check, image upload
│   ├── models/                  # user, product, category, cart, order
│   ├── routes/                  # URL paths, one file per resource
│   ├── services/                # email and payment services
│   ├── utils/                   # AppError, query features, JWT and Cloudinary helpers
│   └── app.js                   # Express app and middleware
├── config.env                   # your settings (not committed)
├── dns-test.js                  # forces Node to use Google DNS
├── server.js                    # connects the database and starts the server
└── package.json
```

## Testing with Postman

1. Start the server with `npm start`.
2. In Postman choose **Import** and select the `postman/collections/veraj-ecommerce-web-app` folder.
3. The requests point to `127.0.0.1:8000`. Set `PORT=8000` in `config.env`, or change the address in the requests if you use another port.
4. Send the requests **in order**. Copy the `token` from the signup or login response and paste it in the **Authorization** tab (type **Bearer Token**) of every protected request.
5. To try the admin requests, sign up (or log in) with a user that has the `admin` role.

| #   | Request                             | Expected                   |
| --- | ----------------------------------- | -------------------------- |
| 1   | Server health check                 | 200, `database: connected` |
| 2   | Signup                              | 201, returns a token       |
| 3   | login                               | 200, returns a token       |
| 4   | Products                            | 200                        |
| 5   | admin categories / create category  | 201                        |
| 6   | admin product mgt / create product  | 201                        |
| 7   | admin users mgt / admin create user | 201                        |
| 8   | admin users mgt / admin get users   | 200                        |
| 9   | admin users mgt / admin get user    | 200                        |
| 10  | admin users mgt / admin delete user | 201                        |

The `data/` folder holds sample categories and products you can use as example data.

## Team Members

Name: Vincent Shalom Omini | Data, postman, controllers, route, src
Name: Sanni Rihanot Oluwatimileyin | Wishlist, readme

## Known Issues and Limitations

- **The server will not start yet.** `app.js` imports `routes/wishlistRoute.js`, but the file in the project is named `wishlistroute` and is not finished. The wishlist controller is empty. Finish the wishlist or remove that import.
- Anyone can choose `admin` as their role when signing up, because `role` is read from the request body. Restrict this before going live.
- The forgot-password email links to a page that does not exist, and the reset-password handler is not finished.
- The category list is at `/category/category` because the route is mounted at `/category` and also defined as `/category`.
- Getting a single product or a single category by id is not working yet.
- The product image upload middleware is not attached to the admin product routes, so creating a product fails with "Every product must have an image".
- Several cart actions need fixing: reading and deleting the cart, and updating an item. Item update and delete read the product id from the request body, not the URL.
- `GET /orders/:id` returns all of your orders, whatever the id is.
- The admin order list is not finished, and updating an order's status needs a fix.
- `helmet` and `cors` are installed but not turned on, and there is no rate limiting.
- If `PORT` is missing the server starts on port 300.
