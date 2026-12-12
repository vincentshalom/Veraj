export class APIFeatures {
  constructor(query, queryParam) {
    this.query = query;
    this.queryParam = queryParam;
  }

  filter() {
    const queryFilter = { ...this.queryParam };
    const excludeFields = ["fields", "limit", "page", "search", "sort"];
    excludeFields.forEach((field) => delete queryFilter[field]);

    let queryObject = JSON.stringify(queryFilter);
    queryObject = queryObject.replace(
      /\b(gt|gte|lt|lte)\b/g,
      (match) => `$${match}`,
    );
    this.query = this.query.find(JSON.parse(queryObject));
    return this;
  }

  search() {
    if (this.queryParam.search) {
      const searchTerm = this.queryParam.search;
      this.query = this.query.find({
        $or: [
          { title: { $regex: searchTerm, $options: "i" } },
          { author: { $regex: searchTerm, $options: "i" } },
        ],
      });
    }
    return this;
  }

  sort() {
    if (this.queryParam.sort) {
      const sortBy = this.queryParam.sort.split(",").join(" ");
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort("-createdAt");
    }
    return this;
  }

  fieldLimit() {
    if (this.queryParam.fields) {
      const fields = this.queryParam.fields.split(",").join(" ");
      this.query = this.query.select(fields);
    } else {
      this.query = this.query.select("-__v");
    }
    return this;
  }

  paginate() {
    const page = Number(this.queryParam.page) || 1;
    const limit = Number(this.queryParam.limit) || 10;
    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);

    return this;
  }
}
