import { io } from "socket.io-client";

// One shared connection to the game server, used by the whole app
// Using the page's hostname means it also works from your phone on the same Wi-Fi
const socket = io(`http://${window.location.hostname}:3000`);

export default socket;