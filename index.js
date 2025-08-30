import { 
  Client, 
  GatewayIntentBits, 
  Partials, 
  REST, 
  Routes, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle 
} from "discord.js";
import dotenv from "dotenv";

dotenv.config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
  partials: [Partials.Channel]
});

let startTime = null;

// --- Slash command: /tura ---
const commands = [
  {
    name: "tura",
    description: "Pornește meniul pentru gestionarea turei"
  }
];

const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log("🔄 Înregistrare comenzi slash (guild)...");
    await rest.put(
      Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
      { body: commands }
    );
    console.log("✅ Slash command /tura înregistrat pe server!");
  } catch (error) {
    console.error("❌ Eroare la înregistrarea comenzilor:", error);
  }
})();

// --- Bot online ---
client.once("ready", () => {
  console.log(`🤖 Bot conectat ca ${client.user.tag}`);
});

// --- Handler pentru /tura ---
client.on("interactionCreate", async (interaction) => {
  if (interaction.isChatInputCommand()) {
    if (interaction.commandName === "tura") {
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("start").setLabel("Începe tura").setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId("end").setLabel("Încheie tura").setStyle(ButtonStyle.Danger),
        new ButtonBuilder().setCustomId("duration").setLabel("Durata tura").setStyle(ButtonStyle.Primary)
      );
      await interaction.reply({ content: "Alege o acțiune:", components: [row] });
    }
  }

  if (interaction.isButton()) {
    if (interaction.customId === "start") {
      startTime = new Date();
      await interaction.reply({ content: `✅ Tura a început la ${startTime.toLocaleTimeString()}`, ephemeral: true });
    }

    if (interaction.customId === "end") {
      if (!startTime) {
        await interaction.reply({ content: "⚠️ Nicio tură nu este activă!", ephemeral: true });
        return;
      }
      const endTime = new Date();
      const duration = Math.floor((endTime - startTime) / 1000);
      await interaction.reply({ content: `⏱️ Tura s-a încheiat. Durata: ${duration} secunde.`, ephemeral: true });
      startTime = null;
    }

    if (interaction.customId === "duration") {
      if (!startTime) {
        await interaction.reply({ content: "⚠️ Nicio tură nu este în desfășurare!", ephemeral: true });
      } else {
        const now = new Date();
        const duration = Math.floor((now - startTime) / 1000);
        await interaction.reply({ content: `⏱️ Durata până acum: ${duration} secunde.`, ephemeral: true });
      }
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
