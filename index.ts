import { Client } from "stoat.js";
import Search from "@flesh-and-blood/search";  
import { cards } from "@flesh-and-blood/cards";  
// import DoubleSidedCard from "@flesh-and-blood/types";  

const cardSearch = new Search.default(cards);

let client = new Client();

client.on("ready", async () =>
  console.info(`Logged in as ${client.user.username}!`),
);

client.on("messageCreate", async (message) => {
  if (message.content.startsWith('/card ')) {
    const query = message.content.slice(6).trim();
    const searchResults = cardSearch.search(query);
    const res = searchResults.searchResults[0];
    const img = res.defaultImage;
    const card_id = res.cardIdentifier;
    const num_results = searchResults.searchResults.length;
    const img_url = `https://content.fabrary.net/cards/${img}.webp`;

    // console.log(searchResults.searchResults[0]);

    const response = await fetch(img_url);  
    const blob = await response.blob();  
    const file = new File([blob], 'image.png', { type: blob.type });  
    const fileId = await client.uploadFile('attachments', file);  

    if (Object.hasOwn(res, 'oppositeSideCardIdentifier')) {
      const card = cards.find(c => c.cardIdentifier === res.oppositeSideCardIdentifier);
      const img = card.defaultImage;
      const backside_img_url = `https://content.fabrary.net/cards/${img}.webp`;
      const response = await fetch(backside_img_url);  
      const blob = await response.blob();  
      const file = new File([blob], 'image.png', { type: blob.type });  
      const fileId2 = await client.uploadFile('attachments', file);  
      message.channel.sendMessage({  
        content: `${num_results} cards found for "${query}"`,
        attachments: [fileId, fileId2],  
      });
    } else {
      message.channel.sendMessage({  
        content: `${num_results} cards found for "${query}"`,
        attachments: [fileId],  
      });
    }
      
  }
});


console.log(process.env.STOAT_BOT_API_KEY);
client.loginBot(process.env.STOAT_BOT_API_KEY);
