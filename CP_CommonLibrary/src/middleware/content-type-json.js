module.exports = (ctx, req) => {
  if (['/filter-meta-data', '/master-data', '/communication-table', '/tables', '/table', '/summary'].some(path => req.url.includes(path))) {
    ctx.res.headers = {
      ...ctx.res.headers,
      'Content-Type': 'application/json',
      'Content-Encoding': 'gzip',
    };
  } else {
    ctx.res.headers = {
      ...ctx.res.headers,
      'Content-Type': 'application/json',
    };
  }
};