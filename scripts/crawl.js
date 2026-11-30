const { runCrawler } = require("../src/crawler");
runCrawler().then(result => {
  console.log(JSON.stringify(result, null, 2));
  if (result.every(x => x.status === "failed")) process.exitCode = 1;
}).catch(error => { console.error(error); process.exitCode = 1; });
