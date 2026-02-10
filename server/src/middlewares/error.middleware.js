export const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Errore di validazione',
      errors: err.errors,
    });
  }

  if (err.code === 'P2002') {
    return res.status(409).json({
      message: 'Il record esiste già (valore duplicato)',
    });
  }

  res.status(err.status || 500).json({
    message: err.message || 'Errore interno del server',
  });
};
