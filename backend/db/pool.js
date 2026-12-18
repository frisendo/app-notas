import "dotenv/config";
import { Client } from "pg";

// Un único cliente para toda la aplicación. Se conecta una vez al arrancar:
// si DATABASE_URL no está definida o Postgres no responde, el proceso muere
// aquí y no más adelante, con el fallo en la primera petición.
const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

export default client;
