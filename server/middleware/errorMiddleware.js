export const notFoundHandler = (req, res) => res.status(404).json({ success: false, message: 'Not found.' });

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err.code === 11000 ? 409 :
    ['ValidationError','CastError'].includes(err.name) ? 400 :
    [400,413,415].includes(err.status) ? err.status : 500;
  res.status(status).json({ success: false, message: status === 409 ?
    'Registration conflict.' : status === 500 ? 'Request failed.' : 'Invalid request.' });
}
