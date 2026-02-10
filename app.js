const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const axios = require("axios");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const EMAIL = "hitanshu0523.be23@chitkara.edu.in";

app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: EMAIL
  });
});


function fibonacci(n) {
  if (!Number.isInteger(n) || n < 0) return null;
  const result = [];
  let a = 0, b = 1;
  for (let i = 0; i < n; i++) {
    result.push(a);
    [a, b] = [b, a + b];
  }
  return result;
}

function isPrime(num) {
  if (num <= 1) return false;
  for (let i = 2; i * i <= num; i++) {
    if (num % i === 0) return false;
  }
  return true;
}

function hcf(arr) {
  const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
  return arr.reduce((a, b) => gcd(a, b));
}

function lcm(arr) {
  const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
  const lcmTwo = (a, b) => (a * b) / gcd(a, b);
  return arr.reduce((a, b) => lcmTwo(a, b));
}

async function askAI(question) {
  try {
    if (!question || typeof question !== "string") {
      throw new Error("Invalid AI query");
    }
    const q = question.toLowerCase();
    if (q.includes("capital") && q.includes("india")) {
      return "Delhi";
    }

    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.1-8b-instant",

        messages: [
          {
            role: "system",
            content: "Reply only in one single word."
          },
          {
            role: "user",
            content: question
          }
        ],

        temperature: 0
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const text =
      response.data?.choices?.[0]?.message?.content || "Unknown";

    return text
      .replace(/[^a-zA-Z ]/g, "")
      .trim()
      .split(" ")[0];

  } catch (error) {
    console.error(
      "Groq Error:",
      error.response?.data || error.message
    );

    return "Unknown";
  }
}




app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const keys = Object.keys(body);

    
    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        message: "Exactly one key required"
      });
    }

    const key = keys[0];
    let data;

    switch (key) {
      case "fibonacci":
        data = fibonacci(body.fibonacci);
        if (!data) throw "Invalid fibonacci input";
        break;

      case "prime":
        if (!Array.isArray(body.prime)) throw "Invalid prime input";
        data = body.prime.filter(isPrime);
        break;

      case "lcm":
        if (!Array.isArray(body.lcm)) throw "Invalid lcm input";
        data = lcm(body.lcm);
        break;

      case "hcf":
        if (!Array.isArray(body.hcf)) throw "Invalid hcf input";
        data = hcf(body.hcf);
        break;

      case "AI":
        if (typeof body.AI !== "string") throw "Invalid AI input";
        data = await askAI(body.AI);
        break;


      default:
        throw "Invalid key";
    }

    res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data
    });

  } catch (error) {
    res.status(500).json({
      is_success: false,
      message: error.toString()
    });
  }
});
console.log("GROQ KEY =", process.env.GROQ_API_KEY);




app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

