module.exports.config = {
  name: "welcome",
  version: "1.1.1",
  hasPermission: 0,
  credits: "𝐘𝟒𝐌𝐑𝟒𝐉",
  description: "Welcome new members with custom group name",
  commandCategory: "GROUP",
  usages: "[on/off]",
  cooldowns: 5
};

const fs = require("fs");
const axios = require("axios");

// Welcome images/GIFs database
const welcomeMedia = [
  "https://i.imgur.com/E9R4McI.jpg",
  "https://i.imgur.com/DJxMQCa.jpg",
  "https://i.imgur.com/AUpCn0i.jpg",
  "https://i.imgur.com/idN3Q3m.jpg",
  "https://i.imgur.com/qpHQpFY.jpg"
];

// Goodbye images/GIFs database
const goodbyeMedia = [
  "https://i.imgur.com/Ul2QkD6.jpg",
  "https://i.imgur.com/UIIPtWr.jpg",
  "https://i.imgur.com/y0dGNh6.jpg",
  "https://i.imgur.com/ORoLUdE.jpg"
];

module.exports.run = async function({ api, event, args }) {
  const { threadID, messageID } = event;
  
  // Initialize welcome system
  if (!global.welcomeSystem) global.welcomeSystem = {};
  
  if (args[0] === "on") {
    global.welcomeSystem[threadID] = true;
    return api.sendMessage("✅ Welcome system enabled for this group!", threadID, messageID);
  } else if (args[0] === "off") {
    global.welcomeSystem[threadID] = false;
    return api.sendMessage("❌ Welcome system disabled for this group!", threadID, messageID);
  } else if (args[0] === "status") {
    const status = global.welcomeSystem[threadID] ? "ON" : "OFF";
    return api.sendMessage(`📊 Welcome system is currently: ${status}`, threadID, messageID);
  } else {
    return api.sendMessage(
      "⚙️ *WELCOME SYSTEM*\n\n" +
      "Usage:\n" +
      "• `.welcome on` - Enable welcome\n" +
      "• `.welcome off` - Disable welcome\n" +
      "• `.welcome status` - Check status\n\n" +
      "Auto welcomes new members with custom group name!",
      threadID, messageID
    );
  }
};

module.exports.handleEvent = async function({ api, event }) {
  const { threadID, logMessageType, logMessageData } = event;
  
  // Check if welcome system is enabled
  if (!global.welcomeSystem) global.welcomeSystem = {};
  if (!global.welcomeSystem[threadID]) return;
  
  try {
    // ========== CUSTOM GROUP NAME (TUMHARA GROUP NAME) ==========
    const GROUP_NAME = "᭄𓆩•๋𝆺꯭𝅥≛⃝🩷𝐅ɼī𝞮ƞ̽𝗱s🌸⃝᚜❥𝐅๏̚ɼ𝞮𝐯𝛆̽ɼ🩵 ⃟•𝆺꯭𝅥✺‌᭄ཀ 🩷🩷🪽";
    
    // ========== WELCOME NEW MEMBERS ==========
    if (logMessageType === "log:subscribe") {
      const addedParticipants = logMessageData.addedParticipants;
      
      for (const participant of addedParticipants) {
        const userID = participant.userFbId;
        const userName = participant.fullName || "Friend";
        
        // Get user info with gender
        let gender = "unknown";
        let firstName = userName.split(' ')[0] || userName;
        
        try {
          const userInfo = await api.getUserInfo(userID);
          const user = userInfo[userID];
          if (user) {
            if (user.gender === true) gender = "female";
            else if (user.gender === false) gender = "male";
          }
        } catch (e) {}
        
        // Gender emoji
        const genderEmoji = gender === "female" ? "👩" : gender === "male" ? "👨" : "🧑";
        
        // ===== WELCOME MESSAGE WITH CUSTOM GROUP NAME =====
        const welcomeMessage = 
          `╔══════════════════╗\n` +
          `     🎉 WELCOME 🎉\n` +
          `╚══════════════════╝\n\n` +
          `✨ ${genderEmoji} *${userName}* ✨\n\n` +
          `आपका हार्दिक स्वागत है हमारे समूह में!\n\n` +
          `━━━━━━━━━━━━━━━━\n` +
          `📌 ${GROUP_NAME}\n` +
          `━━━━━━━━━━━━━━━━\n\n` +
          `💫 आप हमारे परिवार का हिस्सा बनकर हमें गर्व महसूस हो रहा है।\n\n` +
          `📋 *कृपया नियम पढ़ें:*\n` +
          `• सभी का सम्मान करें\n` +
          `• स्पैम न करें\n` +
          `• किसी को परेशान न करें\n` +
          `• गाली गलौज भी न करे न ही किसी से गलत तरीके से बात करे\n\n` +
          `━━━━━━━━━━━━━━━━\n` +
          `❤️ TEAM ${GROUP_NAME} ❤️\n` +
          `━━━━━━━━━━━━━━━━\n` +
          `👑 *by group admin - Y4MR4H D3V* 👑`;
        
        // Select random welcome media
        const randomMedia = welcomeMedia[Math.floor(Math.random() * welcomeMedia.length)];
        
        // Download and send welcome image with message
        try {
          const response = await axios({
            url: randomMedia,
            method: 'GET',
            responseType: 'stream'
          });
          
          api.sendMessage({
            body: welcomeMessage,
            attachment: response.data,
            mentions: [{
              tag: userName,
              id: userID
            }]
          }, threadID);
          
        } catch (mediaError) {
          // If media fails, send only text
          api.sendMessage({
            body: welcomeMessage,
            mentions: [{
              tag: userName,
              id: userID
            }]
          }, threadID);
        }
      }
    }
    
    // ========== GOODBYE LEAVING MEMBERS ==========
    else if (logMessageType === "log:unsubscribe") {
      const leftUserID = logMessageData.leftParticipantFbId;
      
      // Don't send if bot was removed
      if (leftUserID === api.getCurrentUserID()) return;
      
      // Check if kicked or left
      const isKicked = logMessageData.kicked === true;
      
      // Get user info
      let userName = "User";
      let gender = "unknown";
      
      try {
        const userInfo = await api.getUserInfo(leftUserID);
        const user = userInfo[leftUserID];
        if (user) {
          userName = user.name || "User";
          if (user.gender === true) gender = "female";
          else if (user.gender === false) gender = "male";
        }
      } catch (e) {}
      
      const genderEmoji = gender === "female" ? "👩" : gender === "male" ? "👨" : "🧑";
      
      // Create goodbye message
      let goodbyeMessage = "";
      
      if (isKicked) {
        goodbyeMessage = 
          `╔══════════════════╗\n` +
          `     😢 *REMOVED* 😢\n` +
          `╚══════════════════╝\n\n` +
          `${genderEmoji} *${userName}* को एडमिन ने हटा दिया!\n\n` +
          `समूह: ${GROUP_NAME}`;
      } else {
        goodbyeMessage = 
          `╔══════════════════╗\n` +
          `     👋 *GOODBYE* 👋\n` +
          `╚══════════════════╝\n\n` +
          `${genderEmoji} *${userName}* ने समूह छोड़ दिया!\n\n` +
          `हम आपको याद करेंगे... 💔\n\n` +
          `समूह: ${GROUP_NAME}`;
      }
      
      // Select random goodbye media
      const randomMedia = goodbyeMedia[Math.floor(Math.random() * goodbyeMedia.length)];
      
      // Download and send goodbye image
      try {
        const response = await axios({
          url: randomMedia,
          method: 'GET',
          responseType: 'stream'
        });
        
        api.sendMessage({
          body: goodbyeMessage,
          attachment: response.data
        }, threadID);
        
      } catch (mediaError) {
        api.sendMessage(goodbyeMessage, threadID);
      }
    }
    
  } catch (error) {
    console.log("[WELCOME] Error:", error.message);
  }
};