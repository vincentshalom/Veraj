import dns from "dns";
export default dns.setServers(["8.8.8.8", "8.8.4.4"]);
console.log("Node.js DNS forced to Google DNS");
