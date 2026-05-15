import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const PORT = 3000;

const API_URL = process.env.GREEN_API_URL;
const ID_INSTANCE = process.env.GREEN_ID_INSTANCE;
const API_TOKEN_INSTANCE = process.env.GREEN_API_TOKEN;

function api(path) {
  return `${API_URL}/waInstance${ID_INSTANCE}/${path}/${API_TOKEN_INSTANCE}`;
}

app.get("/api/status", async (req, res) => {
  try {
    const response = await fetch(api("getStateInstance"));
    const text = await response.text();

    if (!text) {
      return res.json({ success: false, message: "Empty response from Green API" });
    }

    res.json(JSON.parse(text));
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

app.get("/api/qr", async (req, res) => {
  try {
    const response = await fetch(api("qr"));
    const text = await response.text();

    if (!text) {
      return res.json({
        success: false,
        type: "empty",
        message: "QR not ready. Please reboot instance or wait 1-3 minutes."
      });
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return res.json({
        success: false,
        type: "invalid_response",
        message: text
      });
    }

    res.json(data);
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

app.post("/api/logout", async (req, res) => {
  try {
    const response = await fetch(api("logout"), {
      method: "GET"
    });

    const text = await response.text();

    res.json({
      success: true,
      response: text || "Logout requested"
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

app.post("/api/reboot", async (req, res) => {
  try {
    const response = await fetch(api("reboot"), {
      method: "GET"
    });

    const text = await response.text();

    res.json({
      success: true,
      response: text || "Reboot requested"
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Green API QR System running on http://localhost:${PORT}`);
});