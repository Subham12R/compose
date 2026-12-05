/* global db */
db.getSiblingDB("compose").createUser({
  user: "sponsors",
  pwd: process.env.SPONSOR_DB_PASSWORD,
  roles: [{ role: "readWrite", db: "compose" }],
});
