/** @enum {number} */
const HttpStatusCodes = {
  /** OK (200): The request has succeeded. */
  OK: 200,
  /** Created (201): The request has been fulfilled and resulted in a new resource being created. */
  CREATED: 201,
  /** Accepted (202): The request has been accepted for processing, but the processing has not been completed. */
  ACCEPTED: 202,
  /** No Content (204): The server successfully processed the request, but is not returning any content. */
  NO_CONTENT: 204,
  /** Moved Permanently (301): The requested resource has been assigned a new permanent URI. */
  MOVED_PERMANENTLY: 301,
  /** Found (302): The requested resource resides temporarily under a different URI. */
  FOUND: 302,
  /** Not Modified (304): Indicates that the resource has not been modified since the version specified by the request headers. */
  NOT_MODIFIED: 304,
  /** Bad Request (400): The request could not be understood by the server due to malformed syntax. */
  BAD_REQUEST: 400,
  /** Unauthorized (401): The request requires user authentication. */
  UNAUTHORIZED: 401,
  /** Forbidden (403): The server understood the request, but is refusing to fulfill it. */
  FORBIDDEN: 403,
  /** Not Found (404): The server has not found anything matching the Request-URI. */
  NOT_FOUND: 404,
  /** Method Not Allowed (405): The method specified in the Request-Line is not allowed for the resource identified by the Request-URI. */
  METHOD_NOT_ALLOWED: 405,
  /** Not Acceptable (406): The resource identified by the request is only capable of generating response entities which have content characteristics not acceptable according to the accept headers sent in the request. */
  NOT_ACCEPTABLE: 406,
  /** Unprocessable Entity (422): The server understands the content type of the request entity, and the syntax of the request entity is correct, but it was unable to process the contained instructions. */
  UNPROCESSABLE_ENTITY: 422,
  /** Internal Server Error (500): The server encountered an unexpected condition which prevented it from fulfilling the request. */
  INTERNAL_SERVER_ERROR: 500,
  /** Not Implemented (501): The server does not support the functionality required to fulfill the request. */
  NOT_IMPLEMENTED: 501,
  /** Bad Gateway (502): The server, while acting as a gateway or proxy, received an invalid response from the upstream server. */
  BAD_GATEWAY: 502,
  /** Service Unavailable (503): The server is currently unable to handle the request due to a temporary overloading or maintenance of the server. */
  SERVICE_UNAVAILABLE: 503,
  /** Gateway Timeout (504): The server, while acting as a gateway or proxy, did not receive a timely response from the upstream server. */
  GATEWAY_TIMEOUT: 504,
};

module.exports = HttpStatusCodes;
