const getHealth = (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Squad Code Battle backend is healthy',
    timestamp: new Date().toISOString()
  });
};

module.exports = { getHealth };