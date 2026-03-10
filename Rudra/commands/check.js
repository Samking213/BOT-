// commands/check.js
module.exports.config = {
  name: "check",
  version: "1.0.0",
  hasPermssion: 0,
  description: "Check command status",
  commandCategory: "system",
  usages: "[command name]",
  cooldowns: 3
};

module.exports.run = async function({ api, event, args, client, config }) {
  const { threadID } = event;
  
  // Agar specific command check karni hai
  if (args[0]) {
    const cmdName = args[0].toLowerCase();
    const command = client.commands.get(cmdName);
    
    if (!command) {
      // Check if disabled in config
      const isDisabled = config.commandDisabled?.some(c => c.includes(cmdName));
      const msg = isDisabled 
        ? `❌ Command "${cmdName}" is **disabled** in config.json`
        : `❌ Command "${cmdName}" not found!`;
      return api.sendMessage(msg, threadID);
    }
    
    // Command mil gaya - details do
    const msg = 
      `✅ **Command Found:** ${command.config.name}\n` +
      `📝 **Description:** ${command.config.description || 'N/A'}\n` +
      `🔰 **Category:** ${command.config.commandCategory || 'N/A'}\n` +
      `👥 **Permission:** ${command.config.hasPermssion === 0 ? 'Everyone' : command.config.hasPermssion === 1 ? 'Group Admin' : 'Bot Admin'}\n` +
      `⏱️ **Cooldown:** ${command.config.cooldowns || 0}s\n` +
      `📊 **Status:** ✅ Active`;
    
    return api.sendMessage(msg, threadID);
  }
  
  // Saari commands ki list
  const total = client.commands.size;
  const disabled = config.commandDisabled?.length || 0;
  
  let msg = `📊 **COMMAND STATUS**\n\n`;
  msg += `📌 **Total Commands:** ${total}\n`;
  msg += `❌ **Disabled:** ${disabled}\n`;
  msg += `✅ **Active:** ${total - disabled}\n\n`;
  
  // Category wise breakdown
  const categories = {};
  for (let [name, cmd] of client.commands) {
    const cat = cmd.config.commandCategory || 'Uncategorized';
    if (!categories[cat]) categories[cat] = [];
    categories[cat].push(name);
  }
  
  for (let [cat, cmds] of Object.entries(categories)) {
    msg += `🔰 **${cat}** (${cmds.length})\n`;
    msg += cmds.map(c => `  • .${c}`).join('\n');
    msg += '\n\n';
  }
  
  msg += `💡 Type .check [command] for details`;
  
  api.sendMessage(msg, threadID);
};