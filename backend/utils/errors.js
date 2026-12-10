// An error we throw on purpose (wrong input, out of stock, not allowed...).
// "status" is the HTTP status code sent back to the website.
class BusinessError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "BusinessError";
    this.status = status;
  }
}

module.exports = { BusinessError };
