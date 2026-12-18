import dotenv from "dotenv";
dotenv.config();

import app from "../../api/_server/app";

const PORT = parseInt(process.env.PORT ?? "3001");

app.listen(PORT, () => {
  console.log(`CAMESA API running on http://localhost:${PORT}`);
});
