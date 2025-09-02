-- agent.lua
local json = require("json")

-- Store user interactions
local interactions = {}

-- Function to log user activity
function handle(msg)
  if msg.Action == "LogInteraction" then
    table.insert(interactions, {
      wallet = msg.Wallet,
      dapp = msg.DApp,
      event = msg.Event,
      duration = msg.Duration,
      timestamp = msg.Timestamp,
      tx = msg.Tx
    })
    Send({
      Target = msg.From,
      Data = "✅ Interaction logged for wallet: " .. msg.Wallet
    })
  elseif msg.Action == "GetReport" then
    local report = analyzeInteractions(msg.Wallet)
    Send({
      Target = msg.From,
      Data = report
    })
  end
end

-- Function to analyze usage
function analyzeInteractions(wallet)
  local userData = {}
  for _, v in ipairs(interactions) do
    if v.wallet == wallet then
      table.insert(userData, v)
    end
  end

  if #userData == 0 then
    return "No interactions found for wallet: " .. wallet
  end

  local summary = "📊 Usage Report for " .. wallet .. "\n"
  local totalTime = 0
  local txCount = 0

  for _, act in ipairs(userData) do
    summary = summary .. "- Used " .. act.dapp .. 
      " | Event: " .. act.event ..
      " | Duration: " .. tostring(act.duration) .. "s\n"
    totalTime = totalTime + (act.duration or 0)
    if act.tx ~= nil then txCount = txCount + 1 end
  end

  summary = summary .. "\n⏳ Total Time Spent: " .. tostring(totalTime) .. "s"
  summary = summary .. "\n💸 Transactions Performed: " .. tostring(txCount)

  -- (Optional) Run this summary through AI model for feedback
  summary = summary .. "\n🤖 AI Feedback: Try engaging more with financial dApps for better experience!"

  return summary
end
