import type { Language } from "@/lib/content/types";

export type PhraseScenario =
  | "essentials"
  | "dining"
  | "transit"
  | "hotel"
  | "shopping"
  | "health"
  | "work"
  | "emergency";

export interface PhraseEntry {
  id: string;
  scenario: PhraseScenario;
  phrase: string;
  reading: string;
  meaning: string;
  note?: string;
}

export const SCENARIOS: { id: PhraseScenario; label: string }[] = [
  { id: "essentials", label: "Essentials" },
  { id: "dining", label: "Café & Dining" },
  { id: "transit", label: "Transit & Directions" },
  { id: "hotel", label: "Hotel & Stays" },
  { id: "shopping", label: "Shopping" },
  { id: "health", label: "Health & Doctor" },
  { id: "work", label: "Work & Social" },
  { id: "emergency", label: "Emergencies" },
];

export const PHRASES: Record<Language, PhraseEntry[]> = {
  es: [
    // Essentials
    { id: "es-1", scenario: "essentials", phrase: "Disculpe, ¿habla inglés?", reading: "dees-kool-peh, ah-blah een-glehs", meaning: "Excuse me, do you speak English?" },
    { id: "es-2", scenario: "essentials", phrase: "No entiendo, ¿puede repetirlo?", reading: "noh ehn-tyehn-doh, pweh-deh reh-peh-teer-loh", meaning: "I don't understand, could you repeat that?" },
    { id: "es-3", scenario: "essentials", phrase: "Más despacio, por favor.", reading: "mahs dehs-pah-syoh, pohr fah-bohr", meaning: "More slowly, please." },
    { id: "es-15", scenario: "essentials", phrase: "¿Cómo se dice esto en español?", reading: "koh-moh seh dee-seh ehs-toh ehn ehs-pah-nyohl", meaning: "How do you say this in Spanish?" },
    { id: "es-16", scenario: "essentials", phrase: "Encantado de conocerle.", reading: "ehn-kahn-tah-doh deh koh-noh-sehr-leh", meaning: "Pleased to meet you." },
    { id: "es-17", scenario: "essentials", phrase: "¿Puede escribirlo, por favor?", reading: "pweh-deh ehs-kree-beer-loh, pohr fah-bohr", meaning: "Could you write it down, please?" },
    { id: "es-18", scenario: "essentials", phrase: "Muchas gracias por su ayuda.", reading: "moo-chahs grah-syahs pohr soo ah-yoo-dah", meaning: "Thank you very much for your help." },
    // Dining
    { id: "es-4", scenario: "dining", phrase: "Una mesa para dos, por favor.", reading: "oo-nah meh-sah pah-rah dohs", meaning: "A table for two, please." },
    { id: "es-5", scenario: "dining", phrase: "¿Qué me recomienda?", reading: "keh meh reh-koh-myehn-dah", meaning: "What do you recommend?" },
    { id: "es-6", scenario: "dining", phrase: "La cuenta, por favor.", reading: "lah kwehn-tah, pohr fah-bohr", meaning: "The bill, please." },
    { id: "es-19", scenario: "dining", phrase: "¿Tienen menú en inglés o carta vegetariana?", reading: "tyeh-nehn meh-noo ehn een-glehs", meaning: "Do you have an English menu or vegetarian options?" },
    { id: "es-20", scenario: "dining", phrase: "Soy alérgico a los frutos secos.", reading: "soy ah-lehr-hee-koh ah lohs froo-tohs seh-kohs", meaning: "I am allergic to nuts." },
    { id: "es-21", scenario: "dining", phrase: "Quisiera una jarra de agua sin gas.", reading: "kee-syeh-rah oo-nah hah-rrah deh ah-gwah", meaning: "I would like a pitcher of still water." },
    { id: "es-22", scenario: "dining", phrase: "Todo estaba delicioso, gracias.", reading: "toh-doh ehs-tah-bah deh-lee-syoh-soh", meaning: "Everything was delicious, thank you." },
    // Transit
    { id: "es-7", scenario: "transit", phrase: "¿Dónde está la estación de metro?", reading: "dohn-deh eh-stah lah eh-stah-syohn", meaning: "Where is the metro station?" },
    { id: "es-8", scenario: "transit", phrase: "Un billete de ida y vuelta, por favor.", reading: "oon bee-yeh-teh deh ee-dah ee bwehl-tah", meaning: "A round-trip ticket, please." },
    { id: "es-23", scenario: "transit", phrase: "¿A qué andén llega el tren para Sevilla?", reading: "ah keh ahn-dehn yeh-gah ehl trehn", meaning: "Which platform does the train to Seville arrive at?" },
    { id: "es-24", scenario: "transit", phrase: "¿Tengo que hacer transbordo en esta parada?", reading: "tehn-goh keh ah-sehr trahns-bohr-doh", meaning: "Do I have to transfer at this stop?" },
    { id: "es-25", scenario: "transit", phrase: "Lléveme a esta dirección, por favor.", reading: "yeh-beh-meh ah ehs-tah dee-rehk-syohn", meaning: "Take me to this address, please." },
    { id: "es-26", scenario: "transit", phrase: "¿Está lejos caminando desde aquí?", reading: "ehs-tah leh-hohs kah-mee-nahn-doh", meaning: "Is it far to walk from here?" },
    { id: "es-27", scenario: "transit", phrase: "¿A qué hora sale el último autobús?", reading: "ah keh oh-rah sah-leh ehl ool-tee-moh", meaning: "What time does the last bus leave?" },
    // Hotel
    { id: "es-9", scenario: "hotel", phrase: "Tengo una reserva a nombre de…", reading: "tehn-goh oo-nah reh-sehr-bah", meaning: "I have a reservation under the name…" },
    { id: "es-10", scenario: "hotel", phrase: "¿A qué hora es el desayuno?", reading: "ah keh oh-rah ehs ehl deh-sah-yoo-noh", meaning: "What time is breakfast?" },
    { id: "es-28", scenario: "hotel", phrase: "¿Cuál es la contraseña del wifi?", reading: "kwahl ehs lah kohn-trah-seh-nyah", meaning: "What is the Wi-Fi password?" },
    { id: "es-29", scenario: "hotel", phrase: "¿Puedo dejar el equipaje aquí hasta la tarde?", reading: "pweh-doh deh-hahr ehl eh-kee-pah-heh", meaning: "Can I leave my luggage here until the afternoon?" },
    { id: "es-30", scenario: "hotel", phrase: "El aire acondicionado no funciona bien.", reading: "ehl ahy-reh ah-kohn-dee-syoh-nah-doh noh foon-syoh-nah", meaning: "The air conditioning isn't working properly." },
    { id: "es-31", scenario: "hotel", phrase: "¿Es posible salir un poco más tarde mañana?", reading: "ehs poh-see-bleh sah-leer mahs tahr-deh", meaning: "Is late checkout possible tomorrow?" },
    { id: "es-32", scenario: "hotel", phrase: "Aquí tiene la llave de la habitación.", reading: "ah-kee tyeh-neh lah yah-beh", meaning: "Here is the room key." },
    // Shopping
    { id: "es-11", scenario: "shopping", phrase: "¿Cuánto cuesta esto?", reading: "kwahn-toh kweh-stah eh-stoh", meaning: "How much does this cost?" },
    { id: "es-12", scenario: "shopping", phrase: "¿Puedo pagar con tarjeta?", reading: "pweh-doh pah-gahr kohn tahr-heh-tah", meaning: "Can I pay by card?" },
    { id: "es-33", scenario: "shopping", phrase: "¿Tienen esto en otra talla o color?", reading: "tyeh-nehn ehs-toh ehn oh-trah tah-yah", meaning: "Do you have this in another size or color?" },
    { id: "es-34", scenario: "shopping", phrase: "¿Dónde están los probadores?", reading: "dohn-deh ehs-tahn lohs proh-bah-doh-rehs", meaning: "Where are the fitting rooms?" },
    { id: "es-35", scenario: "shopping", phrase: "Solo estoy mirando, gracias.", reading: "soh-loh ehs-toy mee-rahn-doh", meaning: "I'm just looking, thank you." },
    { id: "es-36", scenario: "shopping", phrase: "¿Me da una bolsa y el recibo, por favor?", reading: "meh dah oo-nah bohl-sah y ehl rreh-see-boh", meaning: "Could you give me a bag and the receipt, please?" },
    { id: "es-37", scenario: "shopping", phrase: "¿Se puede devolver si no me queda bien?", reading: "seh pweh-deh deh-bohl-behr", meaning: "Can it be returned if it doesn't fit?" },
    // Health
    { id: "es-38", scenario: "health", phrase: "No me encuentro bien desde ayer.", reading: "noh meh ehn-kwehn-troh byehn dehs-deh ah-yehr", meaning: "I haven't been feeling well since yesterday." },
    { id: "es-39", scenario: "health", phrase: "Me duele mucho la cabeza y tengo fiebre.", reading: "meh dweh-leh moo-choh lah kah-beh-sah", meaning: "My head hurts a lot and I have a fever." },
    { id: "es-40", scenario: "health", phrase: "¿Tiene algo para el dolor de garganta?", reading: "tyeh-neh ahl-goh pah-rah ehl doh-lohr", meaning: "Do you have anything for a sore throat?" },
    { id: "es-41", scenario: "health", phrase: "Necesito ver a un médico lo antes posible.", reading: "neh-seh-see-toh behr ah oon meh-dee-koh", meaning: "I need to see a doctor as soon as possible." },
    { id: "es-42", scenario: "health", phrase: "Soy alérgico a la penicilina.", reading: "soy ah-lehr-hee-koh ah lah peh-nee-see-lee-nah", meaning: "I am allergic to penicillin." },
    { id: "es-43", scenario: "health", phrase: "¿Cuántas veces al día tomo esta medicina?", reading: "kwahn-tahs beh-sehs ahl dee-ah toh-moh", meaning: "How many times a day do I take this medicine?" },
    // Work & Social
    { id: "es-44", scenario: "work", phrase: "¿A qué te dedicas actualmente?", reading: "ah keh teh deh-dee-kahs ahk-twahl-mehn-teh", meaning: "What do you do for a living right now?" },
    { id: "es-45", scenario: "work", phrase: "Trabajo en tecnología y diseño digital.", reading: "trah-bah-hoh ehn tehk-noh-loh-hee-ah", meaning: "I work in technology and digital design." },
    { id: "es-46", scenario: "work", phrase: "¿Quedamos esta tarde para tomar un café?", reading: "keh-dah-mohs ehs-tah tahr-deh", meaning: "Shall we meet this afternoon for a coffee?" },
    { id: "es-47", scenario: "work", phrase: "Te envío el documento por correo hoy mismo.", reading: "teh ehn-bee-oh ehl doh-koo-mehn-toh", meaning: "I'll send you the document by email today." },
    { id: "es-48", scenario: "work", phrase: "¿Podríamos mover la reunión a mañana?", reading: "poh-dree-ah-mohs moh-behr lah rreh-oo-nyohn", meaning: "Could we move the meeting to tomorrow?" },
    { id: "es-49", scenario: "work", phrase: "¡Qué buena idea, me parece perfecto!", reading: "keh bweh-nah ee-deh-ah", meaning: "What a great idea, that sounds perfect!" },
    // Emergency
    { id: "es-13", scenario: "emergency", phrase: "¡Necesito ayuda, por favor!", reading: "neh-seh-see-toh ah-yoo-dah", meaning: "I need help, please!" },
    { id: "es-14", scenario: "emergency", phrase: "¿Dónde hay una farmacia?", reading: "dohn-deh ahy oo-nah fahr-mah-syah", meaning: "Where is there a pharmacy?" },
    { id: "es-50", scenario: "emergency", phrase: "Llame a una ambulancia, es urgente.", reading: "yah-meh ah oo-nah ahm-boo-lahn-syah", meaning: "Call an ambulance, it's urgent." },
    { id: "es-51", scenario: "emergency", phrase: "He perdido mi pasaporte y mi cartera.", reading: "eh pehr-dee-doh mee pah-sah-pohr-teh", meaning: "I have lost my passport and wallet." },
    { id: "es-52", scenario: "emergency", phrase: "¿Dónde está la comisaría de policía más cercana?", reading: "dohn-deh ehs-tah lah koh-mee-sah-ree-ah", meaning: "Where is the nearest police station?" },
    { id: "es-53", scenario: "emergency", phrase: "¿Puedo usar su teléfono para llamar a mi embajada?", reading: "pweh-doh oo-sahr soo teh-leh-foh-noh", meaning: "May I use your phone to call my embassy?" },
  ],
  fr: [
    // Essentials
    { id: "fr-1", scenario: "essentials", phrase: "Excusez-moi, parlez-vous anglais ?", reading: "ehk-skyoo-zeh mwah, pahr-leh voo ahn-gleh", meaning: "Excuse me, do you speak English?" },
    { id: "fr-2", scenario: "essentials", phrase: "Je ne comprends pas, pouvez-vous répéter ?", reading: "zhuh nuh kohn-prahn pah", meaning: "I don't understand, could you repeat?" },
    { id: "fr-3", scenario: "essentials", phrase: "Plus lentement, s'il vous plaît.", reading: "plyoo lahnt-mahn, seel voo pleh", meaning: "More slowly, please." },
    { id: "fr-15", scenario: "essentials", phrase: "Comment dit-on ceci en français ?", reading: "koh-mahn dee-tohn suh-see ahn frahn-seh", meaning: "How do you say this in French?" },
    { id: "fr-16", scenario: "essentials", phrase: "Enchanté de faire votre connaissance.", reading: "ahn-shahn-teh duh fehr vohtr koh-neh-sahns", meaning: "Pleased to meet you." },
    { id: "fr-17", scenario: "essentials", phrase: "Pouvez-vous l'écrire, s'il vous plaît ?", reading: "poo-veh voo leh-kreer, seel voo pleh", meaning: "Could you write it down, please?" },
    { id: "fr-18", scenario: "essentials", phrase: "Merci beaucoup pour votre aide.", reading: "mehr-see boh-koo poor vohtr ehd", meaning: "Thank you very much for your help." },
    // Dining
    { id: "fr-4", scenario: "dining", phrase: "Une table pour deux, s'il vous plaît.", reading: "yoon tah-bluh poor duh", meaning: "A table for two, please." },
    { id: "fr-5", scenario: "dining", phrase: "Qu'est-ce que vous recommandez ?", reading: "kehs-kuh voo ruh-koh-mahn-deh", meaning: "What do you recommend?" },
    { id: "fr-6", scenario: "dining", phrase: "L'addition, s'il vous plaît.", reading: "lah-dee-syohn, seel voo pleh", meaning: "The bill, please." },
    { id: "fr-19", scenario: "dining", phrase: "Avez-vous une carte en anglais ou des plats végétariens ?", reading: "ah-veh voo yoon kahrt ahn ahn-gleh", meaning: "Do you have an English menu or vegetarian dishes?" },
    { id: "fr-20", scenario: "dining", phrase: "Je suis allergique aux noix et aux arachides.", reading: "zhuh swee ah-lehr-zheek oh nwah", meaning: "I am allergic to nuts and peanuts." },
    { id: "fr-21", scenario: "dining", phrase: "Pourrais-je avoir une carafe d'eau, s'il vous plaît ?", reading: "poo-rehzh ah-vwahr yoon kah-rahf doh", meaning: "Could I have a carafe of tap water, please?" },
    { id: "fr-22", scenario: "dining", phrase: "C'était délicieux, merci infiniment.", reading: "seh-teh deh-lee-syuh", meaning: "It was delicious, thank you very much." },
    // Transit
    { id: "fr-7", scenario: "transit", phrase: "Où est la station de métro ?", reading: "oo eh lah stah-syohn duh meh-troh", meaning: "Where is the metro station?" },
    { id: "fr-8", scenario: "transit", phrase: "Un billet aller-retour, s'il vous plaît.", reading: "uhn bee-yeh ah-leh ruh-toor", meaning: "A round-trip ticket, please." },
    { id: "fr-23", scenario: "transit", phrase: "De quel quai part le train pour Lyon ?", reading: "duh kehl keh pahr luh tran poor lyohn", meaning: "Which platform does the train to Lyon leave from?" },
    { id: "fr-24", scenario: "transit", phrase: "Dois-je changer de ligne à cet arrêt ?", reading: "dwahzh shahn-zheh duh leeny ah seht ah-reh", meaning: "Do I have to change lines at this stop?" },
    { id: "fr-25", scenario: "transit", phrase: "Emmenez-moi à cette adresse, s'il vous plaît.", reading: "ahn-muh-neh mwah ah seht ah-drehs", meaning: "Take me to this address, please." },
    { id: "fr-26", scenario: "transit", phrase: "Est-ce loin à pied d'ici ?", reading: "ehs lwan ah pyeh dee-see", meaning: "Is it far on foot from here?" },
    { id: "fr-27", scenario: "transit", phrase: "À quelle heure passe le dernier bus ?", reading: "ah kehl uhr pahs luh dehr-nyeh byoos", meaning: "What time does the last bus pass?" },
    // Hotel
    { id: "fr-9", scenario: "hotel", phrase: "J'ai une réservation au nom de…", reading: "zheh yoon reh-zehr-vah-syohn", meaning: "I have a reservation under the name…" },
    { id: "fr-10", scenario: "hotel", phrase: "À quelle heure est le petit-déjeuner ?", reading: "ah kehl uhr eh luh puh-tee deh-zhuh-neh", meaning: "What time is breakfast?" },
    { id: "fr-28", scenario: "hotel", phrase: "Quel est le mot de passe du Wi-Fi ?", reading: "kehl eh luh moh duh pahs dyoo wee-fee", meaning: "What is the Wi-Fi password?" },
    { id: "fr-29", scenario: "hotel", phrase: "Puis-je laisser mes bagages ici jusqu'à ce soir ?", reading: "pweezh leh-seh meh bah-gahzh ee-see", meaning: "Can I leave my luggage here until tonight?" },
    { id: "fr-30", scenario: "hotel", phrase: "La climatisation ne fonctionne pas bien.", reading: "lah klee-mah-tee-zah-syohn nuh fohnk-syohn pah", meaning: "The air conditioning isn't working properly." },
    { id: "fr-31", scenario: "hotel", phrase: "Est-il possible de quitter la chambre plus tard demain ?", reading: "eh-teel poh-see-bluh duh kee-teh plyoo tahr", meaning: "Is late checkout possible tomorrow?" },
    { id: "fr-32", scenario: "hotel", phrase: "Voici la clé de ma chambre.", reading: "vwah-see lah kleh duh mah shahn-bruh", meaning: "Here is my room key." },
    // Shopping
    { id: "fr-11", scenario: "shopping", phrase: "Combien coûte ceci ?", reading: "kohn-byahn koot suh-see", meaning: "How much does this cost?" },
    { id: "fr-12", scenario: "shopping", phrase: "Puis-je payer par carte ?", reading: "pweezh peh-yeh pahr kahrt", meaning: "Can I pay by card?" },
    { id: "fr-33", scenario: "shopping", phrase: "Avez-vous ceci dans une autre taille ou couleur ?", reading: "ah-veh voo suh-see dahn zyoon ohtr tahy", meaning: "Do you have this in another size or color?" },
    { id: "fr-34", scenario: "shopping", phrase: "Où sont les cabines d'essayage ?", reading: "oo sohn leh kah-been deh-seh-yahzh", meaning: "Where are the fitting rooms?" },
    { id: "fr-35", scenario: "shopping", phrase: "Je regarde seulement, merci.", reading: "zhuh ruh-gahrd suhl-mahn, mehr-see", meaning: "I'm just looking, thank you." },
    { id: "fr-36", scenario: "shopping", phrase: "Puis-je avoir un sac et le ticket de caisse ?", reading: "pweezh ah-vwahr uhn sahk eh luh tee-keh", meaning: "Can I have a bag and the receipt?" },
    { id: "fr-37", scenario: "shopping", phrase: "Est-il possible d'échanger l'article ?", reading: "eh-teel poh-see-bluh deh-shahn-zheh", meaning: "Is it possible to exchange the item?" },
    // Health
    { id: "fr-38", scenario: "health", phrase: "Je ne me sens pas bien depuis hier.", reading: "zhuh nuh muh sahn pah byan duh-pwee yehr", meaning: "I haven't been feeling well since yesterday." },
    { id: "fr-39", scenario: "health", phrase: "J'ai mal à la tête et j'ai de la fièvre.", reading: "zheh mahl ah lah teht eh zheh duh lah fyehvr", meaning: "I have a headache and a fever." },
    { id: "fr-40", scenario: "health", phrase: "Avez-vous quelque chose pour le mal de gorge ?", reading: "ah-veh voo kehl-kuh shohz poor luh mahl duh gohrzh", meaning: "Do you have something for a sore throat?" },
    { id: "fr-41", scenario: "health", phrase: "J'ai besoin de consulter un médecin rapidement.", reading: "zheh buh-zwan duh kohn-syool-teh uhn meh-du-san", meaning: "I need to see a doctor quickly." },
    { id: "fr-42", scenario: "health", phrase: "Je suis allergique à la pénicilline.", reading: "zhuh swee ah-lehr-zheek ah lah peh-nee-see-leen", meaning: "I am allergic to penicillin." },
    { id: "fr-43", scenario: "health", phrase: "Combien de fois par jour dois-je prendre ce médicament ?", reading: "kohn-byan duh fwah pahr zhoor", meaning: "How many times a day should I take this medicine?" },
    // Work & Social
    { id: "fr-44", scenario: "work", phrase: "Quel est votre métier en ce moment ?", reading: "kehl eh vohtr meh-tyeh ahn suh moh-mahn", meaning: "What is your job at the moment?" },
    { id: "fr-45", scenario: "work", phrase: "Je travaille dans l'informatique et le design.", reading: "zhuh trah-vahy dahn lan-fohr-mah-teek", meaning: "I work in IT and design." },
    { id: "fr-46", scenario: "work", phrase: "On prend un café cet après-midi ?", reading: "ohn prahn uhn kah-feh seht ah-preh mee-dee", meaning: "Shall we grab a coffee this afternoon?" },
    { id: "fr-47", scenario: "work", phrase: "Je vous envoie le document par e-mail aujourd'hui.", reading: "zhuh voo zahn-vwah luh doh-kyoo-mahn", meaning: "I'm sending you the document by email today." },
    { id: "fr-48", scenario: "work", phrase: "Pourrions-nous décaler la réunion à demain ?", reading: "poo-ryohn noo deh-kah-leh lah reh-yoo-nyohn", meaning: "Could we move the meeting to tomorrow?" },
    { id: "fr-49", scenario: "work", phrase: "Excellente idée, cela me convient parfaitement !", reading: "ehk-seh-lahnt ee-deh, suh-lah muh kohn-vyan", meaning: "Excellent idea, that suits me perfectly!" },
    // Emergency
    { id: "fr-13", scenario: "emergency", phrase: "J'ai besoin d'aide, s'il vous plaît !", reading: "zheh buh-zwahn dehd", meaning: "I need help, please!" },
    { id: "fr-14", scenario: "emergency", phrase: "Où y a-t-il une pharmacie ?", reading: "oo ee ah-teel yoon fahr-mah-see", meaning: "Where is there a pharmacy?" },
    { id: "fr-50", scenario: "emergency", phrase: "Appelez une ambulance, c'est urgent !", reading: "ah-puh-leh yoon ahn-byoo-lahns", meaning: "Call an ambulance, it's urgent!" },
    { id: "fr-51", scenario: "emergency", phrase: "J'ai perdu mon passeport et mon portefeuille.", reading: "zheh pehr-dyoo mohn pahs-pohr", meaning: "I lost my passport and my wallet." },
    { id: "fr-52", scenario: "emergency", phrase: "Où se trouve le commissariat le plus proche ?", reading: "oo suh troov luh koh-mee-sah-ryah", meaning: "Where is the nearest police station?" },
    { id: "fr-53", scenario: "emergency", phrase: "Puis-je utiliser votre téléphone pour appeler mon ambassade ?", reading: "pweezh yoo-tee-lee-zeh vohtr teh-leh-fohn", meaning: "May I use your phone to call my embassy?" },
  ],
  it: [
    // Essentials
    { id: "it-1", scenario: "essentials", phrase: "Mi scusi, parla inglese?", reading: "mee skoo-zee, pahr-lah een-gleh-zeh", meaning: "Excuse me, do you speak English?" },
    { id: "it-2", scenario: "essentials", phrase: "Non capisco, può ripetere?", reading: "nohn kah-pee-skoh, pwoh ree-peh-teh-reh", meaning: "I don't understand, could you repeat?" },
    { id: "it-3", scenario: "essentials", phrase: "Più lentamente, per favore.", reading: "pyoo lehn-tah-mehn-teh, pehr fah-voh-reh", meaning: "More slowly, please." },
    { id: "it-15", scenario: "essentials", phrase: "Come si dice questo in italiano?", reading: "koh-meh see dee-cheh kwehs-toh", meaning: "How do you say this in Italian?" },
    { id: "it-16", scenario: "essentials", phrase: "Piacere di conoscerla.", reading: "pyah-cheh-reh dee koh-noh-shehr-lah", meaning: "Pleased to meet you." },
    { id: "it-17", scenario: "essentials", phrase: "Può scriverlo, per favore?", reading: "pwoh skree-vehr-loh, pehr fah-voh-reh", meaning: "Could you write it down, please?" },
    { id: "it-18", scenario: "essentials", phrase: "Grazie mille per il suo aiuto.", reading: "graht-syeh meel-leh pehr eel soo-oh ah-yoo-toh", meaning: "Thank you very much for your help." },
    // Dining
    { id: "it-4", scenario: "dining", phrase: "Un tavolo per due, per favore.", reading: "oon tah-voh-loh pehr doo-eh", meaning: "A table for two, please." },
    { id: "it-5", scenario: "dining", phrase: "Cosa mi consiglia?", reading: "koh-zah mee kohn-see-lyah", meaning: "What do you recommend?" },
    { id: "it-6", scenario: "dining", phrase: "Il conto, per favore.", reading: "eel kohn-toh, pehr fah-voh-reh", meaning: "The bill, please." },
    { id: "it-19", scenario: "dining", phrase: "Avete un menù in inglese o piatti vegetariani?", reading: "ah-veh-teh oon meh-noo een een-gleh-zeh", meaning: "Do you have an English menu or vegetarian dishes?" },
    { id: "it-20", scenario: "dining", phrase: "Sono allergico alla frutta secca.", reading: "soh-noh ahl-lehr-jee-koh", meaning: "I am allergic to nuts." },
    { id: "it-21", scenario: "dining", phrase: "Vorrei una bottiglia d'acqua naturale.", reading: "vohr-reh-ee oo-nah boht-tee-lyah dahk-kwah", meaning: "I would like a bottle of still water." },
    { id: "it-22", scenario: "dining", phrase: "Era tutto buonissimo, grazie.", reading: "eh-rah toot-toh bwoh-nees-see-moh", meaning: "Everything was delicious, thank you." },
    // Transit
    { id: "it-7", scenario: "transit", phrase: "Dov'è la stazione della metro?", reading: "doh-veh lah staht-syoh-neh", meaning: "Where is the metro station?" },
    { id: "it-8", scenario: "transit", phrase: "Un biglietto di andata e ritorno.", reading: "oon bee-lyeht-toh dee ahn-dah-tah eh ree-tohr-noh", meaning: "A round-trip ticket." },
    { id: "it-23", scenario: "transit", phrase: "Da quale binario parte il treno per Firenze?", reading: "dah kwah-leh bee-nah-ryoh pahr-teh", meaning: "Which platform does the train to Florence depart from?" },
    { id: "it-24", scenario: "transit", phrase: "Devo cambiare linea a questa fermata?", reading: "deh-voh kahm-byah-reh lee-neh-ah", meaning: "Do I have to change lines at this stop?" },
    { id: "it-25", scenario: "transit", phrase: "Mi porti a questo indirizzo, per favore.", reading: "mee pohr-tee ah kwehs-toh een-dee-reet-tsoh", meaning: "Take me to this address, please." },
    { id: "it-26", scenario: "transit", phrase: "È lontano a piedi da qui?", reading: "eh lohn-tah-noh ah pyeh-dee dah kwee", meaning: "Is it far on foot from here?" },
    { id: "it-27", scenario: "transit", phrase: "A che ora passa l'ultimo autobus?", reading: "ah keh oh-rah pahs-sah lool-tee-moh", meaning: "What time does the last bus run?" },
    // Hotel
    { id: "it-9", scenario: "hotel", phrase: "Ho una prenotazione a nome di…", reading: "oh oo-nah preh-noh-taht-syoh-neh", meaning: "I have a reservation under the name…" },
    { id: "it-10", scenario: "hotel", phrase: "A che ora è la colazione?", reading: "ah keh oh-rah eh lah koh-laht-syoh-neh", meaning: "What time is breakfast?" },
    { id: "it-28", scenario: "hotel", phrase: "Qual è la password del Wi-Fi?", reading: "kwahl eh lah pahss-wohrd dehl wee-fee", meaning: "What is the Wi-Fi password?" },
    { id: "it-29", scenario: "hotel", phrase: "Posso lasciare i bagagli qui fino a stasera?", reading: "pohs-soh lah-shah-reh ee bah-gah-lyee", meaning: "Can I leave my bags here until tonight?" },
    { id: "it-30", scenario: "hotel", phrase: "L'aria condizionata non funziona bene.", reading: "lah-ryah kohn-deet-syoh-nah-tah nohn foon-tsyoh-nah", meaning: "The air conditioning isn't working properly." },
    { id: "it-31", scenario: "hotel", phrase: "È possibile fare il check-out più tardi domani?", reading: "eh pohs-see-bee-leh fah-reh pyoo tahr-dee", meaning: "Is late checkout possible tomorrow?" },
    { id: "it-32", scenario: "hotel", phrase: "Ecco la chiave della mia camera.", reading: "ehk-koh lah kyah-veh dehl-lah kah-meh-rah", meaning: "Here is my room key." },
    // Shopping
    { id: "it-11", scenario: "shopping", phrase: "Quanto costa questo?", reading: "kwahn-toh koh-stah kweh-stoh", meaning: "How much does this cost?" },
    { id: "it-12", scenario: "shopping", phrase: "Posso pagare con la carta?", reading: "pohs-soh pah-gah-reh kohn lah kahr-tah", meaning: "Can I pay by card?" },
    { id: "it-33", scenario: "shopping", phrase: "Ce l'ha in un'altra taglia o colore?", reading: "cheh lah een oon-ahl-trah tah-lyah", meaning: "Do you have this in another size or color?" },
    { id: "it-34", scenario: "shopping", phrase: "Dove sono i camerini di prova?", reading: "doh-veh soh-noh ee kah-meh-ree-nee", meaning: "Where are the fitting rooms?" },
    { id: "it-35", scenario: "shopping", phrase: "Sto solo guardando, grazie.", reading: "stoh soh-loh gwahr-dahn-doh", meaning: "I'm just looking, thank you." },
    { id: "it-36", scenario: "shopping", phrase: "Mi può dare una busta e lo scontrino?", reading: "mee pwoh dah-reh oo-nah boo-stah", meaning: "Could you give me a bag and the receipt?" },
    { id: "it-37", scenario: "shopping", phrase: "È possibile cambiare l'articolo?", reading: "eh pohs-see-bee-leh kahm-byah-reh", meaning: "Is it possible to exchange the item?" },
    // Health
    { id: "it-38", scenario: "health", phrase: "Non mi sento bene da ieri.", reading: "nohn mee sehn-toh beh-neh dah yeh-ree", meaning: "I haven't been feeling well since yesterday." },
    { id: "it-39", scenario: "health", phrase: "Ho mal di testa e ho la febbre.", reading: "oh mahl dee tehs-tah eh oh lah fehb-breh", meaning: "I have a headache and a fever." },
    { id: "it-40", scenario: "health", phrase: "Ha qualcosa per il mal di gola?", reading: "ah kwahl-koh-zah pehr eel mahl dee goh-lah", meaning: "Do you have something for a sore throat?" },
    { id: "it-41", scenario: "health", phrase: "Ho bisogno di vedere un medico al più presto.", reading: "oh bee-zoh-nyoh dee veh-deh-reh oon meh-dee-koh", meaning: "I need to see a doctor as soon as possible." },
    { id: "it-42", scenario: "health", phrase: "Sono allergico alla penicillina.", reading: "soh-noh ahl-lehr-jee-koh", meaning: "I am allergic to penicillin." },
    { id: "it-43", scenario: "health", phrase: "Quante volte al giorno devo prendere questa medicina?", reading: "kwahn-teh vohl-teh ahl johr-noh", meaning: "How many times a day should I take this medicine?" },
    // Work & Social
    { id: "it-44", scenario: "work", phrase: "Che lavoro fai in questo periodo?", reading: "keh lah-voh-roh fahy een kwehs-toh peh-ree-oh-doh", meaning: "What kind of work do you do right now?" },
    { id: "it-45", scenario: "work", phrase: "Lavoro nel settore tecnologico e nel design.", reading: "lah-voh-roh nehl seht-toh-reh tehk-noh-loh-jee-koh", meaning: "I work in technology and design." },
    { id: "it-46", scenario: "work", phrase: "Prendiamo un caffè oggi pomeriggio?", reading: "prehn-dyah-moh oon kahf-feh ohj-jee", meaning: "Shall we grab a coffee this afternoon?" },
    { id: "it-47", scenario: "work", phrase: "Le mando il documento via email oggi stesso.", reading: "leh mahn-doh eel doh-koo-mehn-toh", meaning: "I'll send you the document by email today." },
    { id: "it-48", scenario: "work", phrase: "Possiamo spostare la riunione a domani?", reading: "pohs-syah-moh spoh-stah-reh lah ryoo-nyoh-neh", meaning: "Can we move the meeting to tomorrow?" },
    { id: "it-49", scenario: "work", phrase: "Ottima idea, per me va benissimo!", reading: "oht-tee-mah ee-deh-ah", meaning: "Great idea, that works great for me!" },
    // Emergency
    { id: "it-13", scenario: "emergency", phrase: "Ho bisogno di aiuto, per favore!", reading: "oh bee-zoh-nyoh dee ah-yoo-toh", meaning: "I need help, please!" },
    { id: "it-14", scenario: "emergency", phrase: "Dov'è una farmacia?", reading: "doh-veh oo-nah fahr-mah-chee-ah", meaning: "Where is a pharmacy?" },
    { id: "it-50", scenario: "emergency", phrase: "Chiami un'ambulanza, è urgente!", reading: "kyah-mee oon-ahm-boo-lahn-tsah", meaning: "Call an ambulance, it's urgent!" },
    { id: "it-51", scenario: "emergency", phrase: "Ho perso il passaporto e il portafoglio.", reading: "oh pehr-soh eel pahs-sah-pohr-toh", meaning: "I lost my passport and my wallet." },
    { id: "it-52", scenario: "emergency", phrase: "Dov'è la stazione di polizia più vicina?", reading: "doh-veh lah staht-syoh-neh dee poh-leet-syah", meaning: "Where is the nearest police station?" },
    { id: "it-53", scenario: "emergency", phrase: "Posso usare il suo telefono per chiamare l'ambasciata?", reading: "pohs-soh oo-zah-reh eel soo-oh teh-leh-foh-noh", meaning: "May I use your phone to call the embassy?" },
  ],
  ja: [
    // Essentials
    { id: "ja-1", scenario: "essentials", phrase: "すみません、英語を話せますか？", reading: "すみません、えいごをはなせますか？", meaning: "Excuse me, do you speak English?" },
    { id: "ja-2", scenario: "essentials", phrase: "もう一度お願いします。", reading: "もういちどおねがいします。", meaning: "One more time, please." },
    { id: "ja-3", scenario: "essentials", phrase: "もう少しゆっくり話してください。", reading: "もうすこしゆっくりはなしてください。", meaning: "Please speak a little more slowly." },
    { id: "ja-15", scenario: "essentials", phrase: "これは日本語で何と言いますか？", reading: "これはにほんごでなんといいますか？", meaning: "How do you say this in Japanese?" },
    { id: "ja-16", scenario: "essentials", phrase: "はじめまして、よろしくお願いします。", reading: "はじめまして、よろしくおねがいします。", meaning: "Nice to meet you." },
    { id: "ja-17", scenario: "essentials", phrase: "ここに書いていただけますか？", reading: "ここにかいていただけますか？", meaning: "Could you write it down here?" },
    { id: "ja-18", scenario: "essentials", phrase: "助かりました、ありがとうございます。", reading: "たすかりました、ありがとうございます。", meaning: "That was a big help, thank you." },
    // Dining
    { id: "ja-4", scenario: "dining", phrase: "二人です。", reading: "ふたりです。", meaning: "Table for two." },
    { id: "ja-5", scenario: "dining", phrase: "おすすめは何ですか？", reading: "おすすめはなんですか？", meaning: "What do you recommend?" },
    { id: "ja-6", scenario: "dining", phrase: "お会計をお願いします。", reading: "おかいけいをおねがいします。", meaning: "The bill, please." },
    { id: "ja-19", scenario: "dining", phrase: "英語のメニューはありますか？", reading: "えいごのメニューはありますか？", meaning: "Do you have an English menu?" },
    { id: "ja-20", scenario: "dining", phrase: "ピーナッツのアレルギーがあります。", reading: "ピーナッツのアレルギーがあります。", meaning: "I have a peanut allergy." },
    { id: "ja-21", scenario: "dining", phrase: "お水をいただけますか？", reading: "おみずをいただけますか？", meaning: "Could I have some water?" },
    { id: "ja-22", scenario: "dining", phrase: "とてもおいしかったです、ごちそうさまでした。", reading: "とてもおいしかったです、ごちそうさまでした。", meaning: "It was delicious, thank you for the meal." },
    // Transit
    { id: "ja-7", scenario: "transit", phrase: "駅はどこですか？", reading: "えきはどこですか？", meaning: "Where is the station?" },
    { id: "ja-8", scenario: "transit", phrase: "この電車は東京に行きますか？", reading: "このでんしゃはとうきょうにいきますか？", meaning: "Does this train go to Tokyo?" },
    { id: "ja-23", scenario: "transit", phrase: "京都行きの新幹線は何番線ですか？", reading: "きょうといきのしんかんせんはなんばんせんですか？", meaning: "Which platform is the Shinkansen for Kyoto?" },
    { id: "ja-24", scenario: "transit", phrase: "この駅で乗り換える必要がありますか？", reading: "このえきでのりかえるひつようがありますか？", meaning: "Do I need to transfer at this station?" },
    { id: "ja-25", scenario: "transit", phrase: "この住所までお願いします。", reading: "このじゅうしょまでおねがいします。", meaning: "To this address, please." },
    { id: "ja-26", scenario: "transit", phrase: "ここから歩いて行けますか？", reading: "ここからあるいていけますか？", meaning: "Can I walk there from here?" },
    { id: "ja-27", scenario: "transit", phrase: "終電は何時ですか？", reading: "しゅうでんはなんじですか？", meaning: "What time is the last train?" },
    // Hotel
    { id: "ja-9", scenario: "hotel", phrase: "予約しています。", reading: "よやくしています。", meaning: "I have a reservation." },
    { id: "ja-10", scenario: "hotel", phrase: "朝食は何時からですか？", reading: "ちょうしょくはなんじからですか？", meaning: "What time does breakfast start?" },
    { id: "ja-28", scenario: "hotel", phrase: "Wi-Fiのパスワードを教えてください。", reading: "ワイファイのパスワードをおしえてください。", meaning: "Please tell me the Wi-Fi password." },
    { id: "ja-29", scenario: "hotel", phrase: "チェックインまで荷物を預けられますか？", reading: "チェックインまでにもつをあずけられますか？", meaning: "Can I store my luggage until check-in?" },
    { id: "ja-30", scenario: "hotel", phrase: "部屋のエアコンが動きません。", reading: "へやのエアコンがうごきません。", meaning: "The room's air conditioner isn't working." },
    { id: "ja-31", scenario: "hotel", phrase: "チェックアウトを延長できますか？", reading: "チェックアウトをえんちょうできますか？", meaning: "Can I extend check-out?" },
    { id: "ja-32", scenario: "hotel", phrase: "部屋の鍵をお願いします。", reading: "へやのかぎをおねがいします。", meaning: "The room key, please." },
    // Shopping
    { id: "ja-11", scenario: "shopping", phrase: "これはいくらですか？", reading: "これはいくらですか？", meaning: "How much is this?" },
    { id: "ja-12", scenario: "shopping", phrase: "クレジットカードは使えますか？", reading: "クレジットカードはつかえますか？", meaning: "Can I use a credit card?" },
    { id: "ja-33", scenario: "shopping", phrase: "もう少し大きいサイズはありますか？", reading: "もうすこしおおきいサイズはありますか？", meaning: "Do you have a slightly larger size?" },
    { id: "ja-34", scenario: "shopping", phrase: "試着室はどこですか？", reading: "しちゃくしつはどこですか？", meaning: "Where is the fitting room?" },
    { id: "ja-35", scenario: "shopping", phrase: "見ているだけです、ありがとうございます。", reading: "みているだけです、ありがとうございます。", meaning: "I'm just looking, thank you." },
    { id: "ja-36", scenario: "shopping", phrase: "袋とレシートをください。", reading: "ふくろとレシートをください。", meaning: "A bag and a receipt, please." },
    { id: "ja-37", scenario: "shopping", phrase: "免税の手続きはできますか？", reading: "めんぜいのてつづきはできますか？", meaning: "Can I do tax-free processing?" },
    // Health
    { id: "ja-38", scenario: "health", phrase: "昨日から体調が悪いです。", reading: "きのうからたいちょうがわるいです。", meaning: "I haven't been feeling well since yesterday." },
    { id: "ja-39", scenario: "health", phrase: "頭が痛くて、熱があります。", reading: "あたまがいたくて、ねつがあります。", meaning: "My head hurts and I have a fever." },
    { id: "ja-40", scenario: "health", phrase: "のどの痛みに効く薬はありますか？", reading: "のどのいたみにきくくすりはありますか？", meaning: "Do you have medicine for a sore throat?" },
    { id: "ja-41", scenario: "health", phrase: "近くに病院はありますか？", reading: "ちかくにびょういんはありますか？", meaning: "Is there a hospital nearby?" },
    { id: "ja-42", scenario: "health", phrase: "薬のアレルギーがあります。", reading: "くすりのアレルギーがあります。", meaning: "I have a drug allergy." },
    { id: "ja-43", scenario: "health", phrase: "この薬は一日に何回飲みますか？", reading: "このくすりはいちにちになんかいのみますか？", meaning: "How many times a day do I take this medicine?" },
    // Work & Social
    { id: "ja-44", scenario: "work", phrase: "お仕事は何をされていますか？", reading: "おしごとはなにをされていますか？", meaning: "What kind of work do you do?" },
    { id: "ja-45", scenario: "work", phrase: "ITとデザインの仕事をしています。", reading: "アイティーとデザインのしごとをしています。", meaning: "I work in IT and design." },
    { id: "ja-46", scenario: "work", phrase: "午後、一緒にコーヒーを飲みませんか？", reading: "ごご、いっしょにコーヒーをのみませんか？", meaning: "Would you like to get coffee together this afternoon?" },
    { id: "ja-47", scenario: "work", phrase: "今日中に資料をメールで送ります。", reading: "きょうじゅうにしりょうをメールでおくります。", meaning: "I'll send the document by email today." },
    { id: "ja-48", scenario: "work", phrase: "会議を明日に変更できますか？", reading: "かいぎをあしたにへんこうできますか？", meaning: "Can we reschedule the meeting to tomorrow?" },
    { id: "ja-49", scenario: "work", phrase: "いい考えですね、ぜひそうしましょう。", reading: "いいかんがえですね、ぜひそうしましょう。", meaning: "That's a great idea, let's definitely do that." },
    // Emergency
    { id: "ja-13", scenario: "emergency", phrase: "助けてください！", reading: "たすけてください！", meaning: "Please help me!" },
    { id: "ja-14", scenario: "emergency", phrase: "薬局はどこですか？", reading: "やっきょくはどこですか？", meaning: "Where is the pharmacy?" },
    { id: "ja-50", scenario: "emergency", phrase: "救急車を呼んでください！", reading: "きゅうきゅうしゃをよんでください！", meaning: "Please call an ambulance!" },
    { id: "ja-51", scenario: "emergency", phrase: "パスポートと財布をなくしました。", reading: "パスポートとさいふをなくしました。", meaning: "I lost my passport and wallet." },
    { id: "ja-52", scenario: "emergency", phrase: "一番近い交番はどこですか？", reading: "いちばんちかいこうばんはどこですか？", meaning: "Where is the nearest police box?" },
    { id: "ja-53", scenario: "emergency", phrase: "大使館に電話したいのですが。", reading: "たいしかんにでんわしたいのですが。", meaning: "I need to call my embassy." },
  ],
};
