// Expose the APIs at the paths in the brief (/feed, /swipe, /matches) as well as /api/*
module.exports = { async rewrites() { return ["feed", "swipe", "matches"].map(p => ({ source: `/${p}`, destination: `/api/${p}` })); } };
