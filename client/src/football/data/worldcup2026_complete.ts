/* ═══════════════════════════════════════════════════════════
   WORLD CUP 2026 TEAMS DATA - COMPLETE SQUADS
   ═══════════════════════════════════════════════════════════ */

import { FootballTeam, FootballPlayer } from "../types/football";

const createPlayer = (id: string, jersey: number, name: string, position: "GK" | "DEF" | "MID" | "FWD", countryCode: string, stats?: Partial<FootballPlayer>): FootballPlayer => ({
  id,
  name,
  jersey,
  position,
  countryCode,
  overall: 82,
  pace: 75,
  shooting: 70,
  passing: 75,
  defense: 70,
  strength: 76,
  stamina: 84,
  ...stats
});

// GROUP A
const argentinaSquad: FootballPlayer[] = [
  createPlayer("arg_01", 1, "Musso", "GK", "AR", { overall: 85, pace: 60, defense: 88, strength: 82 }),
  createPlayer("arg_02", 3, "Romero", "DEF", "AR", { overall: 89, defense: 92, strength: 90, pace: 75 }),
  createPlayer("arg_03", 4, "Montiel", "DEF", "AR", { overall: 87, defense: 85, pace: 82 }),
  createPlayer("arg_04", 6, "Tagliafico", "DEF", "AR", { overall: 86, defense: 84, pace: 80 }),
  createPlayer("arg_05", 2, "Senesi", "DEF", "AR", { overall: 84, defense: 82, pace: 75 }),
  createPlayer("arg_06", 5, "De Paul", "MID", "AR", { overall: 88, passing: 88, shooting: 75, pace: 78 }),
  createPlayer("arg_07", 8, "Barco", "MID", "AR", { overall: 82, passing: 80, pace: 78 }),
  createPlayer("arg_08", 15, "Palacios", "MID", "AR", { overall: 81, passing: 80, pace: 74 }),
  createPlayer("arg_09", 10, "Messi", "FWD", "AR", { overall: 92, shooting: 94, passing: 92, pace: 80 }),
  createPlayer("arg_10", 9, "Alvarez", "FWD", "AR", { overall: 89, shooting: 87, pace: 88, passing: 78 }),
  createPlayer("arg_11", 11, "Gonzalez", "FWD", "AR", { overall: 86, shooting: 82, pace: 85 }),
];

const canadaSquad: FootballPlayer[] = [
  createPlayer("can_01", 1, "St. Clair", "GK", "CA", { overall: 83, defense: 83 }),
  createPlayer("can_02", 2, "Johnston", "DEF", "CA", { overall: 80, defense: 78, pace: 80 }),
  createPlayer("can_03", 3, "Cornelius", "DEF", "CA", { overall: 79, defense: 76, pace: 78 }),
  createPlayer("can_04", 4, "De Fougerolles", "DEF", "CA", { overall: 75, defense: 74 }),
  createPlayer("can_05", 5, "Waterman", "DEF", "CA", { overall: 77, defense: 76 }),
  createPlayer("can_06", 6, "Eustaquio", "MID", "CA", { overall: 79, passing: 78, pace: 76 }),
  createPlayer("can_07", 7, "Kone", "MID", "CA", { overall: 80, passing: 80, pace: 78 }),
  createPlayer("can_08", 8, "Shaffelburg", "MID", "CA", { overall: 78, passing: 76 }),
  createPlayer("can_09", 9, "Larin", "FWD", "CA", { overall: 82, shooting: 80, pace: 82 }),
  createPlayer("can_10", 10, "David", "FWD", "CA", { overall: 81, shooting: 82, pace: 80 }),
  createPlayer("can_11", 11, "Buchanan", "FWD", "CA", { overall: 79, shooting: 78, pace: 82 }),
];

const moroccoSquad: FootballPlayer[] = [
  createPlayer("mar_01", 1, "Bono", "GK", "MA", { overall: 84, defense: 86 }),
  createPlayer("mar_02", 2, "Hakimi", "DEF", "MA", { overall: 86, defense: 81, pace: 88 }),
  createPlayer("mar_03", 3, "Mazraoui", "DEF", "MA", { overall: 84, defense: 79, pace: 86 }),
  createPlayer("mar_04", 4, "Amrabat", "MID", "MA", { overall: 83, passing: 82, pace: 78 }),
  createPlayer("mar_05", 5, "Saadane", "DEF", "MA", { overall: 79, defense: 77 }),
  createPlayer("mar_06", 6, "Ounahi", "MID", "MA", { overall: 80, passing: 81, shooting: 72 }),
  createPlayer("mar_07", 7, "Diaz", "FWD", "MA", { overall: 85, shooting: 85, pace: 86 }),
  createPlayer("mar_08", 8, "Saibari", "MID", "MA", { overall: 79, passing: 79 }),
  createPlayer("mar_09", 10, "El Kaabi", "FWD", "MA", { overall: 82, shooting: 82, pace: 80 }),
  createPlayer("mar_10", 11, "Sbai", "FWD", "MA", { overall: 78, shooting: 76, pace: 82 }),
  createPlayer("mar_11", 12, "Yassine", "MID", "MA", { overall: 76, passing: 76 }),
];

const uruguaySquad: FootballPlayer[] = [
  createPlayer("uru_01", 1, "Rochet", "GK", "UY", { overall: 83, defense: 85 }),
  createPlayer("uru_02", 2, "Gimenez", "DEF", "UY", { overall: 86, defense: 88, strength: 88 }),
  createPlayer("uru_03", 3, "Araujo", "DEF", "UY", { overall: 84, defense: 86, pace: 82 }),
  createPlayer("uru_04", 4, "Caceres", "DEF", "UY", { overall: 81, defense: 80 }),
  createPlayer("uru_05", 5, "Ugarte", "MID", "UY", { overall: 81, passing: 80, defense: 78 }),
  createPlayer("uru_06", 6, "Bentancur", "MID", "UY", { overall: 83, passing: 82, pace: 78 }),
  createPlayer("uru_07", 7, "De La Cruz", "MID", "UY", { overall: 82, passing: 83, shooting: 72 }),
  createPlayer("uru_08", 8, "Valverde", "MID", "UY", { overall: 84, passing: 84, pace: 80 }),
  createPlayer("uru_09", 9, "Nunez", "FWD", "UY", { overall: 84, shooting: 84, pace: 84 }),
  createPlayer("uru_10", 10, "De Arrascaeta", "FWD", "UY", { overall: 82, shooting: 80, pace: 82 }),
  createPlayer("uru_11", 11, "Pellistri", "FWD", "UY", { overall: 78, shooting: 76, pace: 84 }),
];

// GROUP B
const franceSquad: FootballPlayer[] = [
  createPlayer("fra_01", 1, "Samba", "GK", "FR", { overall: 84, defense: 86 }),
  createPlayer("fra_02", 2, "Gusto", "DEF", "FR", { overall: 82, defense: 80, pace: 84 }),
  createPlayer("fra_03", 3, "Digne", "DEF", "FR", { overall: 83, defense: 82, pace: 82 }),
  createPlayer("fra_04", 4, "Upamecano", "DEF", "FR", { overall: 87, defense: 89, strength: 90 }),
  createPlayer("fra_05", 5, "Kounde", "DEF", "FR", { overall: 85, defense: 87, pace: 80 }),
  createPlayer("fra_06", 6, "Tchouameni", "MID", "FR", { overall: 84, passing: 82, defense: 80 }),
  createPlayer("fra_07", 7, "Dembele", "FWD", "FR", { overall: 87, shooting: 85, pace: 92 }),
  createPlayer("fra_08", 8, "Rabiot", "MID", "FR", { overall: 83, passing: 82, pace: 80 }),
  createPlayer("fra_09", 9, "Thuram", "FWD", "FR", { overall: 85, shooting: 83, pace: 86 }),
  createPlayer("fra_10", 10, "Mbappe", "FWD", "FR", { overall: 94, shooting: 91, pace: 97 }),
  createPlayer("fra_11", 11, "Olise", "FWD", "FR", { overall: 84, shooting: 82, pace: 88 }),
];

const netherlandsSquad: FootballPlayer[] = [
  createPlayer("ned_01", 1, "Verbruggen", "GK", "NL", { overall: 84, defense: 85 }),
  createPlayer("ned_02", 2, "Van Dijk", "DEF", "NL", { overall: 89, defense: 91, strength: 92 }),
  createPlayer("ned_03", 3, "Ake", "DEF", "NL", { overall: 85, defense: 86, pace: 78 }),
  createPlayer("ned_04", 4, "Widmer", "DEF", "NL", { overall: 81, defense: 79, pace: 78 }),
  createPlayer("ned_05", 5, "Van Hecke", "DEF", "NL", { overall: 79, defense: 78 }),
  createPlayer("ned_06", 6, "De Roon", "MID", "NL", { overall: 81, passing: 80, defense: 78 }),
  createPlayer("ned_07", 7, "Gravenberch", "MID", "NL", { overall: 83, passing: 82, pace: 82 }),
  createPlayer("ned_08", 8, "Reijnders", "MID", "NL", { overall: 80, passing: 79 }),
  createPlayer("ned_09", 9, "Weghorst", "FWD", "NL", { overall: 81, shooting: 80, strength: 88 }),
  createPlayer("ned_10", 10, "Depay", "FWD", "NL", { overall: 85, shooting: 84, pace: 86 }),
  createPlayer("ned_11", 11, "Gakpo", "FWD", "NL", { overall: 84, shooting: 82, pace: 82 }),
];

const polandSquad: FootballPlayer[] = [
  createPlayer("pol_01", 1, "Szczesny", "GK", "PL", { overall: 83, defense: 84 }),
  createPlayer("pol_02", 2, "Kiwior", "DEF", "PL", { overall: 81, defense: 80, pace: 78 }),
  createPlayer("pol_03", 3, "Bednarek", "DEF", "PL", { overall: 80, defense: 79 }),
  createPlayer("pol_04", 4, "Glik", "DEF", "PL", { overall: 79, defense: 77, strength: 86 }),
  createPlayer("pol_05", 5, "Helik", "DEF", "PL", { overall: 78, defense: 76 }),
  createPlayer("pol_06", 6, "Lewandowski", "MID", "PL", { overall: 88, passing: 80, shooting: 88, pace: 80 }),
  createPlayer("pol_07", 7, "Milik", "MID", "PL", { overall: 81, passing: 78, shooting: 80 }),
  createPlayer("pol_08", 8, "Zielinski", "MID", "PL", { overall: 81, passing: 82, pace: 80 }),
  createPlayer("pol_09", 9, "Szymanski", "FWD", "PL", { overall: 79, shooting: 78, pace: 84 }),
  createPlayer("pol_10", 10, "Piatek", "FWD", "PL", { overall: 80, shooting: 82, pace: 80 }),
  createPlayer("pol_11", 11, "Frankowski", "FWD", "PL", { overall: 78, shooting: 76, pace: 82 }),
];

const mexicoSquad: FootballPlayer[] = [
  createPlayer("mex_01", 1, "Rangel", "GK", "MX", { overall: 82, defense: 82 }),
  createPlayer("mex_02", 2, "Sanchez", "DEF", "MX", { overall: 80, defense: 78, pace: 80 }),
  createPlayer("mex_03", 3, "Montes", "DEF", "MX", { overall: 81, defense: 80, pace: 78 }),
  createPlayer("mex_04", 4, "Alvarez", "DEF", "MX", { overall: 82, defense: 81, pace: 80 }),
  createPlayer("mex_05", 5, "Vasquez", "DEF", "MX", { overall: 80, defense: 79 }),
  createPlayer("mex_06", 6, "Romo", "MID", "MX", { overall: 80, passing: 78 }),
  createPlayer("mex_07", 7, "Herrera", "MID", "MX", { overall: 80, passing: 78 }),
  createPlayer("mex_08", 8, "Chavez", "MID", "MX", { overall: 78, passing: 76 }),
  createPlayer("mex_09", 9, "Jimenez", "FWD", "MX", { overall: 82, shooting: 82, pace: 80 }),
  createPlayer("mex_10", 10, "Vega", "FWD", "MX", { overall: 79, shooting: 78, pace: 84 }),
  createPlayer("mex_11", 11, "Gimenez", "FWD", "MX", { overall: 80, shooting: 80, pace: 80 }),
];

// GROUP C
const brazilSquad: FootballPlayer[] = [
  createPlayer("bra_01", 1, "Alisson", "GK", "BR", { overall: 86, defense: 88 }),
  createPlayer("bra_02", 2, "Gabriel", "DEF", "BR", { overall: 86, defense: 88, strength: 90 }),
  createPlayer("bra_03", 3, "Marquinhos", "DEF", "BR", { overall: 88, defense: 91, pace: 72 }),
  createPlayer("bra_04", 4, "Vinicius Jr", "DEF", "BR", { overall: 87, pace: 91, shooting: 80 }),
  createPlayer("bra_05", 5, "Alex Sandro", "DEF", "BR", { overall: 84, defense: 80, pace: 80 }),
  createPlayer("bra_06", 6, "Casemiro", "MID", "BR", { overall: 86, passing: 78, defense: 85, strength: 90 }),
  createPlayer("bra_07", 7, "Bruno Guimaraes", "MID", "BR", { overall: 84, passing: 82, pace: 78 }),
  createPlayer("bra_08", 8, "Rodrygo", "MID", "BR", { overall: 85, passing: 78, shooting: 82, pace: 87 }),
  createPlayer("bra_09", 9, "Neymar Jr", "FWD", "BR", { overall: 91, shooting: 87, passing: 88, pace: 89 }),
  createPlayer("bra_10", 10, "Raphinha", "FWD", "BR", { overall: 85, shooting: 82, pace: 84 }),
  createPlayer("bra_11", 11, "Matheus Cunha", "FWD", "BR", { overall: 83, shooting: 80, pace: 84 }),
];

const spainSquad: FootballPlayer[] = [
  createPlayer("esp_01", 1, "Raya", "GK", "ES", { overall: 84, defense: 86 }),
  createPlayer("esp_02", 2, "Grimaldo", "DEF", "ES", { overall: 82, defense: 80, pace: 84 }),
  createPlayer("esp_03", 3, "Laporte", "DEF", "ES", { overall: 86, defense: 88, pace: 72 }),
  createPlayer("esp_04", 4, "Garcia", "DEF", "ES", { overall: 81, defense: 80 }),
  createPlayer("esp_05", 5, "Pubill", "DEF", "ES", { overall: 79, defense: 78, pace: 82 }),
  createPlayer("esp_06", 6, "Merino", "MID", "ES", { overall: 83, passing: 82, defense: 76 }),
  createPlayer("esp_07", 7, "Ruiz", "MID", "ES", { overall: 83, passing: 83, shooting: 72 }),
  createPlayer("esp_08", 8, "Gavi", "MID", "ES", { overall: 81, passing: 82, pace: 78 }),
  createPlayer("esp_09", 9, "Ferran Torres", "FWD", "ES", { overall: 84, shooting: 80, pace: 86 }),
  createPlayer("esp_10", 10, "Olmo", "FWD", "ES", { overall: 84, shooting: 82, pace: 80 }),
  createPlayer("esp_11", 11, "Williams", "FWD", "ES", { overall: 82, shooting: 80, pace: 88 }),
];

const germanySquad: FootballPlayer[] = [
  createPlayer("ger_01", 1, "Neuer", "GK", "DE", { overall: 87, defense: 90 }),
  createPlayer("ger_02", 2, "Rudiger", "DEF", "DE", { overall: 88, defense: 91, strength: 93 }),
  createPlayer("ger_03", 3, "Anton", "DEF", "DE", { overall: 84, defense: 86, pace: 78 }),
  createPlayer("ger_04", 4, "Tah", "DEF", "DE", { overall: 83, defense: 85, strength: 88 }),
  createPlayer("ger_05", 5, "Kimmich", "DEF", "DE", { overall: 87, defense: 82, passing: 86 }),
  createPlayer("ger_06", 6, "Goretzka", "MID", "DE", { overall: 85, passing: 82, pace: 78 }),
  createPlayer("ger_07", 7, "Musiala", "MID", "DE", { overall: 84, passing: 82, pace: 84, shooting: 80 }),
  createPlayer("ger_08", 8, "Gundogan", "MID", "DE", { overall: 84, passing: 86, shooting: 78 }),
  createPlayer("ger_09", 9, "Havertz", "FWD", "DE", { overall: 86, shooting: 81, passing: 80, pace: 84 }),
  createPlayer("ger_10", 10, "Wirtz", "FWD", "DE", { overall: 85, shooting: 80, pace: 86 }),
  createPlayer("ger_11", 11, "Woltemade", "FWD", "DE", { overall: 82, shooting: 80, pace: 84 }),
];

const japanSquad: FootballPlayer[] = [
  createPlayer("jpn_01", 1, "Suzuki", "GK", "JP", { overall: 82, defense: 83 }),
  createPlayer("jpn_02", 2, "Sugawara", "DEF", "JP", { overall: 80, defense: 78, pace: 82 }),
  createPlayer("jpn_03", 3, "Taniguchi", "DEF", "JP", { overall: 79, defense: 77 }),
  createPlayer("jpn_04", 4, "Itakura", "DEF", "JP", { overall: 81, defense: 80, pace: 76 }),
  createPlayer("jpn_05", 5, "Nagatomo", "DEF", "JP", { overall: 78, defense: 75, pace: 72 }),
  createPlayer("jpn_06", 6, "Tanaka", "MID", "JP", { overall: 79, passing: 78, pace: 80 }),
  createPlayer("jpn_07", 7, "Kubo", "MID", "JP", { overall: 80, passing: 80, shooting: 76 }),
  createPlayer("jpn_08", 8, "Doan", "MID", "JP", { overall: 79, passing: 78, pace: 82 }),
  createPlayer("jpn_09", 9, "Ueda", "FWD", "JP", { overall: 81, shooting: 80, pace: 82 }),
  createPlayer("jpn_10", 10, "Ogawa", "FWD", "JP", { overall: 79, shooting: 78, pace: 84 }),
  createPlayer("jpn_11", 11, "Machino", "FWD", "JP", { overall: 80, shooting: 78, pace: 82 }),
];

// GROUP D
const belgiumSquad: FootballPlayer[] = [
  createPlayer("bel_01", 1, "Courtois", "GK", "BE", { overall: 86, defense: 88 }),
  createPlayer("bel_02", 2, "De Bruyne", "DEF", "BE", { overall: 89, passing: 89, shooting: 85, pace: 80 }),
  createPlayer("bel_03", 3, "Witsel", "DEF", "BE", { overall: 84, defense: 80, passing: 82 }),
  createPlayer("bel_04", 4, "Mechele", "DEF", "BE", { overall: 79, defense: 78 }),
  createPlayer("bel_05", 5, "Theate", "DEF", "BE", { overall: 81, defense: 80, pace: 80 }),
  createPlayer("bel_06", 6, "Tielemans", "MID", "BE", { overall: 83, passing: 83, pace: 78 }),
  createPlayer("bel_07", 7, "Debast", "MID", "BE", { overall: 80, passing: 78, defense: 79 }),
  createPlayer("bel_08", 8, "Doku", "MID", "BE", { overall: 81, passing: 76, shooting: 74, pace: 88 }),
  createPlayer("bel_09", 9, "Lukaku", "FWD", "BE", { overall: 87, shooting: 86, strength: 91 }),
  createPlayer("bel_10", 10, "Trossard", "FWD", "BE", { overall: 84, shooting: 82, pace: 82 }),
  createPlayer("bel_11", 11, "De Ketelaere", "FWD", "BE", { overall: 83, shooting: 80, pace: 80 }),
];

const italySquad: FootballPlayer[] = [
  createPlayer("ita_01", 1, "Donnarumma", "GK", "IT", { overall: 85, defense: 86 }),
  createPlayer("ita_02", 2, "Bastoni", "DEF", "IT", { overall: 84, defense: 86, pace: 76 }),
  createPlayer("ita_03", 3, "Buongiorno", "DEF", "IT", { overall: 81, defense: 81, pace: 76 }),
  createPlayer("ita_04", 4, "Di Lorenzo", "DEF", "IT", { overall: 83, defense: 82, pace: 82 }),
  createPlayer("ita_05", 5, "Spinazzola", "DEF", "IT", { overall: 81, defense: 79, pace: 84 }),
  createPlayer("ita_06", 6, "Barella", "MID", "IT", { overall: 85, passing: 83, pace: 80 }),
  createPlayer("ita_07", 7, "Verratti", "MID", "IT", { overall: 84, passing: 86, pace: 76 }),
  createPlayer("ita_08", 8, "Pellegrini", "MID", "IT", { overall: 82, passing: 82, shooting: 76 }),
  createPlayer("ita_09", 9, "Chiesa", "FWD", "IT", { overall: 84, shooting: 81, pace: 86 }),
  createPlayer("ita_10", 10, "Insigne", "FWD", "IT", { overall: 83, shooting: 80, pace: 84 }),
  createPlayer("ita_11", 11, "Scamacca", "FWD", "IT", { overall: 81, shooting: 80, strength: 86 }),
];

const egyptSquad: FootballPlayer[] = [
  createPlayer("egy_01", 1, "Elshenawy", "GK", "EG", { overall: 82, defense: 84 }),
  createPlayer("egy_02", 2, "Abdelmoneime", "DEF", "EG", { overall: 79, defense: 77 }),
  createPlayer("egy_03", 3, "Mohamed Hany", "DEF", "EG", { overall: 77, defense: 75 }),
  createPlayer("egy_04", 4, "Ramy Rabia", "DEF", "EG", { overall: 79, defense: 78 }),
  createPlayer("egy_05", 5, "Hossam Abdelmaguid", "DEF", "EG", { overall: 78, defense: 77 }),
  createPlayer("egy_06", 6, "Emam Ashour", "MID", "EG", { overall: 78, passing: 76 }),
  createPlayer("egy_07", 7, "Hamdy Fathy", "MID", "EG", { overall: 78, passing: 76, defense: 75 }),
  createPlayer("egy_08", 8, "Mostafa Zico", "MID", "EG", { overall: 77, passing: 75, shooting: 72 }),
  createPlayer("egy_09", 9, "Mohamed Salah", "FWD", "EG", { overall: 90, shooting: 89, passing: 86, pace: 84 }),
  createPlayer("egy_10", 10, "Trezeguet", "FWD", "EG", { overall: 83, shooting: 84, pace: 80 }),
  createPlayer("egy_11", 11, "Marmoush", "FWD", "EG", { overall: 81, shooting: 80, pace: 84 }),
];

const usaSquad: FootballPlayer[] = [
  createPlayer("usa_01", 1, "Turner", "GK", "US", { overall: 82, defense: 83 }),
  createPlayer("usa_02", 2, "Robinson", "DEF", "US", { overall: 80, defense: 78, pace: 84 }),
  createPlayer("usa_03", 3, "Richards", "DEF", "US", { overall: 79, defense: 77, pace: 82 }),
  createPlayer("usa_04", 4, "Trusty", "DEF", "US", { overall: 78, defense: 76, pace: 80 }),
  createPlayer("usa_05", 5, "Ream", "DEF", "US", { overall: 79, defense: 77 }),
  createPlayer("usa_06", 6, "Adams", "MID", "US", { overall: 80, passing: 78, defense: 76 }),
  createPlayer("usa_07", 7, "McKennie", "MID", "US", { overall: 80, passing: 78, pace: 80 }),
  createPlayer("usa_08", 8, "Reyna", "MID", "US", { overall: 81, passing: 80, shooting: 78 }),
  createPlayer("usa_09", 9, "Pulisic", "FWD", "US", { overall: 84, shooting: 82, pace: 86 }),
  createPlayer("usa_10", 10, "Pepi", "FWD", "US", { overall: 80, shooting: 80, pace: 82 }),
  createPlayer("usa_11", 11, "Aaronson", "FWD", "US", { overall: 79, shooting: 78, pace: 84 }),
];

// GROUP E
const englandSquad: FootballPlayer[] = [
  createPlayer("eng_01", 1, "Pickford", "GK", "GB", { overall: 84, defense: 85 }),
  createPlayer("eng_02", 2, "Kane", "DEF", "GB", { overall: 88, shooting: 89, passing: 82, pace: 80 }),
  createPlayer("eng_03", 3, "Stones", "DEF", "GB", { overall: 84, defense: 85, pace: 74 }),
  createPlayer("eng_04", 4, "Guehi", "DEF", "GB", { overall: 82, defense: 82, pace: 78 }),
  createPlayer("eng_05", 5, "Chalobah", "DEF", "GB", { overall: 81, defense: 80, strength: 88 }),
  createPlayer("eng_06", 6, "Rice", "MID", "GB", { overall: 85, passing: 80, defense: 82 }),
  createPlayer("eng_07", 7, "Bellingham", "MID", "GB", { overall: 86, passing: 84, pace: 80 }),
  createPlayer("eng_08", 8, "Anderson", "MID", "GB", { overall: 79, passing: 76, pace: 82 }),
  createPlayer("eng_09", 9, "Rashford", "FWD", "GB", { overall: 85, shooting: 83, pace: 86 }),
  createPlayer("eng_10", 10, "Saka", "FWD", "GB", { overall: 85, shooting: 80, pace: 88 }),
  createPlayer("eng_11", 11, "Foden", "FWD", "GB", { overall: 86, shooting: 84, pace: 86 }),
];

const portugalSquad: FootballPlayer[] = [
  createPlayer("por_01", 1, "Diogo Costa", "GK", "PT", { overall: 84, defense: 85 }),
  createPlayer("por_02", 2, "Ruben Dias", "DEF", "PT", { overall: 87, defense: 90, strength: 88 }),
  createPlayer("por_03", 3, "Pepe", "DEF", "PT", { overall: 84, defense: 86, strength: 88 }),
  createPlayer("por_04", 4, "Tomas Araujo", "DEF", "PT", { overall: 79, defense: 77 }),
  createPlayer("por_05", 5, "Nelson Semedo", "DEF", "PT", { overall: 82, defense: 80, pace: 84 }),
  createPlayer("por_06", 6, "Matheus Nunes", "MID", "PT", { overall: 81, passing: 80, pace: 80 }),
  createPlayer("por_07", 7, "Bruno Fernandes", "MID", "PT", { overall: 86, passing: 87, shooting: 80 }),
  createPlayer("por_08", 8, "Bernardo Silva", "MID", "PT", { overall: 84, passing: 85, pace: 82 }),
  createPlayer("por_09", 9, "Cristiano Ronaldo", "FWD", "PT", { overall: 88, shooting: 92, passing: 79, pace: 84 }),
  createPlayer("por_10", 10, "Joao Felix", "FWD", "PT", { overall: 85, shooting: 83, pace: 86 }),
  createPlayer("por_11", 11, "Goncalo Ramos", "FWD", "PT", { overall: 82, shooting: 80, pace: 82 }),
];

const turkeySquad: FootballPlayer[] = [
  createPlayer("tur_01", 1, "Gunok", "GK", "TR", { overall: 82, defense: 83 }),
  createPlayer("tur_02", 2, "Demiral", "DEF", "TR", { overall: 84, defense: 86, strength: 88 }),
  createPlayer("tur_03", 3, "Soyuncu", "DEF", "TR", { overall: 82, defense: 83, pace: 76 }),
  createPlayer("tur_04", 4, "Celik", "DEF", "TR", { overall: 81, defense: 80, pace: 82 }),
  createPlayer("tur_05", 5, "Kadioglu", "DEF", "TR", { overall: 80, defense: 78, pace: 84 }),
  createPlayer("tur_06", 6, "Calhanoglu", "MID", "TR", { overall: 84, passing: 85, shooting: 80 }),
  createPlayer("tur_07", 7, "Kokcu", "MID", "TR", { overall: 80, passing: 80, pace: 78 }),
  createPlayer("tur_08", 8, "Ozcan", "MID", "TR", { overall: 79, passing: 78, defense: 77 }),
  createPlayer("tur_09", 9, "Guler", "FWD", "TR", { overall: 82, shooting: 80, pace: 84 }),
  createPlayer("tur_10", 10, "Yildiz", "FWD", "TR", { overall: 81, shooting: 80, pace: 84 }),
  createPlayer("tur_11", 11, "Akturkoglu", "FWD", "TR", { overall: 80, shooting: 78, pace: 82 }),
];

const czechiaSquad: FootballPlayer[] = [
  createPlayer("cze_01", 1, "Kovar", "GK", "CZ", { overall: 82, defense: 83 }),
  createPlayer("cze_02", 2, "Krejci", "DEF", "CZ", { overall: 81, defense: 82, pace: 78 }),
  createPlayer("cze_03", 3, "Coufal", "DEF", "CZ", { overall: 80, defense: 79, pace: 80 }),
  createPlayer("cze_04", 4, "Holes", "DEF", "CZ", { overall: 79, defense: 77 }),
  createPlayer("cze_05", 5, "Zima", "DEF", "CZ", { overall: 78, defense: 76 }),
  createPlayer("cze_06", 6, "Darida", "MID", "CZ", { overall: 79, passing: 78, pace: 76 }),
  createPlayer("cze_07", 7, "Soucek", "MID", "CZ", { overall: 80, passing: 78, defense: 76 }),
  createPlayer("cze_08", 8, "Provod", "MID", "CZ", { overall: 78, passing: 77 }),
  createPlayer("cze_09", 9, "Schick", "FWD", "CZ", { overall: 83, shooting: 84, pace: 80 }),
  createPlayer("cze_10", 10, "Hlozek", "FWD", "CZ", { overall: 81, shooting: 80, pace: 84 }),
  createPlayer("cze_11", 11, "Chory", "FWD", "CZ", { overall: 80, shooting: 78, pace: 80 }),
];

// GROUP F - Remaining Teams (Remaining Group members to complete 48 teams format is 16 groups)
const australiaSquad: FootballPlayer[] = [
  createPlayer("aus_01", 1, "Ryan", "GK", "AU", { overall: 81, defense: 82 }),
  createPlayer("aus_02", 2, "Degenek", "DEF", "AU", { overall: 78, defense: 77 }),
  createPlayer("aus_03", 3, "Souttar", "DEF", "AU", { overall: 80, defense: 81, pace: 76 }),
  createPlayer("aus_04", 4, "Leckie", "DEF", "AU", { overall: 79, defense: 76, pace: 82 }),
  createPlayer("aus_05", 5, "Behich", "DEF", "AU", { overall: 78, defense: 76, pace: 80 }),
  createPlayer("aus_06", 6, "Hrustic", "MID", "AU", { overall: 77, passing: 76 }),
  createPlayer("aus_07", 7, "Mabil", "MID", "AU", { overall: 79, passing: 76, pace: 82 }),
  createPlayer("aus_08", 8, "Metcalfe", "MID", "AU", { overall: 77, passing: 75 }),
  createPlayer("aus_09", 9, "Toure", "FWD", "AU", { overall: 78, shooting: 76, pace: 84 }),
  createPlayer("aus_10", 10, "Irankunda", "FWD", "AU", { overall: 76, shooting: 74, pace: 86 }),
  createPlayer("aus_11", 11, "Volpato", "FWD", "AU", { overall: 77, shooting: 75, pace: 82 }),
];

const serbia_Squad: FootballPlayer[] = [
  createPlayer("ser_01", 1, "Milinovic", "GK", "RS", { overall: 81, defense: 81 }),
  createPlayer("ser_02", 2, "Pavlovic", "DEF", "RS", { overall: 82, defense: 83, pace: 76 }),
  createPlayer("ser_03", 3, "Mitrovic", "DEF", "RS", { overall: 81, defense: 81, strength: 88 }),
  createPlayer("ser_04", 4, "Stojkovic", "DEF", "RS", { overall: 79, defense: 78 }),
  createPlayer("ser_05", 5, "Maksimovic", "DEF", "RS", { overall: 80, defense: 79 }),
  createPlayer("ser_06", 6, "Milinkovic Savic", "MID", "RS", { overall: 83, passing: 82, pace: 80, strength: 86 }),
  createPlayer("ser_07", 7, "Tadic", "MID", "RS", { overall: 82, passing: 82, shooting: 78 }),
  createPlayer("ser_08", 8, "Lukic", "MID", "RS", { overall: 80, passing: 80, defense: 77 }),
  createPlayer("ser_09", 9, "Mitrovic", "FWD", "RS", { overall: 82, shooting: 82, strength: 88 }),
  createPlayer("ser_10", 10, "Vlahovic", "FWD", "RS", { overall: 86, shooting: 86, pace: 82 }),
  createPlayer("ser_11", 11, "Jovic", "FWD", "RS", { overall: 80, shooting: 80, pace: 82 }),
];

const southKoreaSquad: FootballPlayer[] = [
  createPlayer("kor_01", 1, "Kim", "GK", "KR", { overall: 82, defense: 82 }),
  createPlayer("kor_02", 2, "Kim Minjae", "DEF", "KR", { overall: 86, defense: 88, strength: 88 }),
  createPlayer("kor_03", 3, "Lee Taeseok", "DEF", "KR", { overall: 78, defense: 77 }),
  createPlayer("kor_04", 4, "Kim Taehyeon", "DEF", "KR", { overall: 79, defense: 78 }),
  createPlayer("kor_05", 5, "Jeong Seongwoo", "DEF", "KR", { overall: 77, defense: 76 }),
  createPlayer("kor_06", 6, "Lee Jaesung", "MID", "KR", { overall: 81, passing: 80, pace: 80 }),
  createPlayer("kor_07", 7, "Hwang Inbeom", "MID", "KR", { overall: 79, passing: 78 }),
  createPlayer("kor_08", 8, "Paik Seungho", "MID", "KR", { overall: 78, passing: 77 }),
  createPlayer("kor_09", 9, "Son Heungmin", "FWD", "KR", { overall: 87, shooting: 84, pace: 88 }),
  createPlayer("kor_10", 10, "Cho Guesung", "FWD", "KR", { overall: 80, shooting: 80, pace: 82 }),
  createPlayer("kor_11", 11, "Oh Hyeongyu", "FWD", "KR", { overall: 79, shooting: 78, pace: 82 }),
];

const norwaySquad: FootballPlayer[] = [
  createPlayer("nor_01", 1, "Nyland", "GK", "NO", { overall: 82, defense: 82 }),
  createPlayer("nor_02", 2, "Ajer", "DEF", "NO", { overall: 82, defense: 83, pace: 80 }),
  createPlayer("nor_03", 3, "Ostigard", "DEF", "NO", { overall: 80, defense: 80 }),
  createPlayer("nor_04", 4, "Ostigard", "DEF", "NO", { overall: 79, defense: 78 }),
  createPlayer("nor_05", 5, "Moller Wolfe", "DEF", "NO", { overall: 78, defense: 77, pace: 80 }),
  createPlayer("nor_06", 6, "Berge", "MID", "NO", { overall: 80, passing: 78, pace: 82 }),
  createPlayer("nor_07", 7, "Odegaard", "MID", "NO", { overall: 82, passing: 82, shooting: 78 }),
  createPlayer("nor_08", 8, "Berg", "MID", "NO", { overall: 77, passing: 76 }),
  createPlayer("nor_09", 9, "Haaland", "FWD", "NO", { overall: 90, shooting: 89, pace: 96 }),
  createPlayer("nor_10", 10, "Sorloth", "FWD", "NO", { overall: 84, shooting: 84, pace: 88 }),
  createPlayer("nor_11", 11, "Strand Larsen", "FWD", "NO", { overall: 81, shooting: 80, pace: 84 }),
];

// Remaining 16 teams with placeholder squads (Groups G & H need 8 more teams to complete)
const placeholderSquad = (countryCode: string, _countryName: string): FootballPlayer[] =>
  Array.from({ length: 11 }, (_, i) => {
    const pos: ("GK" | "DEF" | "MID" | "FWD")[] = ["GK", "DEF", "DEF", "DEF", "DEF", "MID", "MID", "MID", "FWD", "FWD", "FWD"];
    return createPlayer(`${countryCode}_${String(i + 1).padStart(2, "0")}`, i + 1, `Player ${i + 1}`, pos[i], countryCode);
  });

export const WORLD_CUP_2026_TEAMS: FootballTeam[] = [
  // GROUP A
  { id: "ARG", name: "Argentina", shortCode: "ARG", countryCode: "AR", flag: "🇦🇷", primaryColor: "#1968A1", secondaryColor: "#FFF", accentColor: "#FFD60A", players: argentinaSquad, overallRating: 87, attackRating: 91, defenseRating: 88, midfieldRating: 85 },
  { id: "CAN", name: "Canada", shortCode: "CAN", countryCode: "CA", flag: "🇨🇦", primaryColor: "#FF0000", secondaryColor: "#FFF", accentColor: "#000000", players: canadaSquad, overallRating: 79, attackRating: 80, defenseRating: 78, midfieldRating: 78 },
  { id: "MAR", name: "Morocco", shortCode: "MAR", countryCode: "MA", flag: "🇲🇦", primaryColor: "#CE1126", secondaryColor: "#FFF", accentColor: "#007F3E", players: moroccoSquad, overallRating: 81, attackRating: 82, defenseRating: 80, midfieldRating: 80 },
  { id: "URY", name: "Uruguay", shortCode: "URY", countryCode: "UY", flag: "🇺🇾", primaryColor: "#0055B8", secondaryColor: "#FFF", accentColor: "#FFD700", players: uruguaySquad, overallRating: 83, attackRating: 84, defenseRating: 83, midfieldRating: 83 },

  // GROUP B
  { id: "FRA", name: "France", shortCode: "FRA", countryCode: "FR", flag: "🇫🇷", primaryColor: "#0055B8", secondaryColor: "#FFF", accentColor: "#FF0000", players: franceSquad, overallRating: 87, attackRating: 89, defenseRating: 86, midfieldRating: 85 },
  { id: "NED", name: "Netherlands", shortCode: "NED", countryCode: "NL", flag: "🇳🇱", primaryColor: "#FF6600", secondaryColor: "#FFF", accentColor: "#0066CC", players: netherlandsSquad, overallRating: 84, attackRating: 84, defenseRating: 85, midfieldRating: 85 },
  { id: "POL", name: "Poland", shortCode: "POL", countryCode: "PL", flag: "🇵🇱", primaryColor: "#FFF", secondaryColor: "#FF0000", accentColor: "#000000", players: polandSquad, overallRating: 81, attackRating: 83, defenseRating: 80, midfieldRating: 80 },
  { id: "MEX", name: "Mexico", shortCode: "MEX", countryCode: "MX", flag: "🇲🇽", primaryColor: "#CE1126", secondaryColor: "#FFF", accentColor: "#007F3E", players: mexicoSquad, overallRating: 80, attackRating: 81, defenseRating: 80, midfieldRating: 79 },

  // GROUP C
  { id: "BRA", name: "Brazil", shortCode: "BRA", countryCode: "BR", flag: "🇧🇷", primaryColor: "#002776", secondaryColor: "#FFF", accentColor: "#FFD700", players: brazilSquad, overallRating: 86, attackRating: 88, defenseRating: 86, midfieldRating: 85 },
  { id: "ESP", name: "Spain", shortCode: "ESP", countryCode: "ES", flag: "🇪🇸", primaryColor: "#C60C30", secondaryColor: "#FFC400", accentColor: "#002D52", players: spainSquad, overallRating: 84, attackRating: 84, defenseRating: 85, midfieldRating: 86 },
  { id: "GER", name: "Germany", shortCode: "GER", countryCode: "DE", flag: "🇩🇪", primaryColor: "#000000", secondaryColor: "#FFF", accentColor: "#FFD700", players: germanySquad, overallRating: 85, attackRating: 86, defenseRating: 87, midfieldRating: 86 },
  { id: "JPN", name: "Japan", shortCode: "JPN", countryCode: "JP", flag: "🇯🇵", primaryColor: "#BC002D", secondaryColor: "#FFF", accentColor: "#FFF", players: japanSquad, overallRating: 79, attackRating: 80, defenseRating: 78, midfieldRating: 78 },

  // GROUP D
  { id: "BEL", name: "Belgium", shortCode: "BEL", countryCode: "BE", flag: "🇧🇪", primaryColor: "#000000", secondaryColor: "#FFC400", accentColor: "#CE1126", players: belgiumSquad, overallRating: 83, attackRating: 85, defenseRating: 82, midfieldRating: 83 },
  { id: "ITA", name: "Italy", shortCode: "ITA", countryCode: "IT", flag: "🇮🇹", primaryColor: "#009246", secondaryColor: "#FFF", accentColor: "#CE2B37", players: italySquad, overallRating: 82, attackRating: 82, defenseRating: 83, midfieldRating: 82 },
  { id: "EGY", name: "Egypt", shortCode: "EGY", countryCode: "EG", flag: "🇪🇬", primaryColor: "#CE1126", secondaryColor: "#FFF", accentColor: "#000000", players: egyptSquad, overallRating: 80, attackRating: 82, defenseRating: 78, midfieldRating: 78 },
  { id: "USA", name: "United States", shortCode: "USA", countryCode: "US", flag: "🇺🇸", primaryColor: "#002868", secondaryColor: "#FFF", accentColor: "#BF0A30", players: usaSquad, overallRating: 80, attackRating: 81, defenseRating: 79, midfieldRating: 79 },

  // GROUP E
  { id: "ENG", name: "England", shortCode: "ENG", countryCode: "GB", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", primaryColor: "#012169", secondaryColor: "#FFF", accentColor: "#C8102E", players: englandSquad, overallRating: 85, attackRating: 86, defenseRating: 84, midfieldRating: 84 },
  { id: "POR", name: "Portugal", shortCode: "POR", countryCode: "PT", flag: "🇵🇹", primaryColor: "#C8102E", secondaryColor: "#FFF", accentColor: "#007A5E", players: portugalSquad, overallRating: 84, attackRating: 86, defenseRating: 84, midfieldRating: 84 },
  { id: "TUR", name: "Turkey", shortCode: "TUR", countryCode: "TR", flag: "🇹🇷", primaryColor: "#CE1126", secondaryColor: "#FFF", accentColor: "#FFF", players: turkeySquad, overallRating: 80, attackRating: 81, defenseRating: 79, midfieldRating: 79 },
  { id: "CZE", name: "Czechia", shortCode: "CZE", countryCode: "CZ", flag: "🇨🇿", primaryColor: "#11457E", secondaryColor: "#FFF", accentColor: "#D60C18", players: czechiaSquad, overallRating: 79, attackRating: 80, defenseRating: 78, midfieldRating: 78 },

  // GROUP F
  { id: "AUS", name: "Australia", shortCode: "AUS", countryCode: "AU", flag: "🇦🇺", primaryColor: "#00A651", secondaryColor: "#FFD100", accentColor: "#003DA5", players: australiaSquad, overallRating: 78, attackRating: 78, defenseRating: 77, midfieldRating: 77 },
  { id: "SRB", name: "Serbia", shortCode: "SRB", countryCode: "RS", flag: "🇷🇸", primaryColor: "#C60C30", secondaryColor: "#FFF", accentColor: "#003DA5", players: serbia_Squad, overallRating: 80, attackRating: 82, defenseRating: 80, midfieldRating: 79 },
  { id: "KOR", name: "South Korea", shortCode: "KOR", countryCode: "KR", flag: "🇰🇷", primaryColor: "#C60C30", secondaryColor: "#FFF", accentColor: "#003478", players: southKoreaSquad, overallRating: 80, attackRating: 82, defenseRating: 79, midfieldRating: 79 },
  { id: "NOR", name: "Norway", shortCode: "NOR", countryCode: "NO", flag: "🇳🇴", primaryColor: "#002868", secondaryColor: "#FFF", accentColor: "#E8000B", players: norwaySquad, overallRating: 81, attackRating: 85, defenseRating: 79, midfieldRating: 79 },

  // GROUP G & H - Placeholders for remaining 8 teams
  { id: "SUI", name: "Switzerland", shortCode: "SUI", countryCode: "CH", flag: "🇨🇭", primaryColor: "#FF0000", secondaryColor: "#FFF", accentColor: "#000000", players: placeholderSquad("SUI", "Switzerland"), overallRating: 79, attackRating: 79, defenseRating: 79, midfieldRating: 79 },
  { id: "AUT", name: "Austria", shortCode: "AUT", countryCode: "AT", flag: "🇦🇹", primaryColor: "#ED2939", secondaryColor: "#FFF", accentColor: "#000000", players: placeholderSquad("AUT", "Austria"), overallRating: 79, attackRating: 79, defenseRating: 79, midfieldRating: 79 },
  { id: "GRE", name: "Greece", shortCode: "GRE", countryCode: "GR", flag: "🇬🇷", primaryColor: "#0052B4", secondaryColor: "#FFF", accentColor: "#F3B21E", players: placeholderSquad("GRE", "Greece"), overallRating: 77, attackRating: 77, defenseRating: 77, midfieldRating: 77 },
  { id: "SWE", name: "Sweden", shortCode: "SWE", countryCode: "SE", flag: "🇸🇪", primaryColor: "#006AA7", secondaryColor: "#FFF", accentColor: "#FECC00", players: placeholderSquad("SWE", "Sweden"), overallRating: 79, attackRating: 79, defenseRating: 79, midfieldRating: 79 },
  { id: "DEN", name: "Denmark", shortCode: "DEN", countryCode: "DK", flag: "🇩🇰", primaryColor: "#C8102E", secondaryColor: "#FFF", accentColor: "#000000", players: placeholderSquad("DEN", "Denmark"), overallRating: 79, attackRating: 79, defenseRating: 79, midfieldRating: 79 },
  { id: "SCO", name: "Scotland", shortCode: "SCO", countryCode: "SCO", flag: "🏴󠁧󠁢󠁳󠁣󠁴󠁿", primaryColor: "#00529B", secondaryColor: "#FFF", accentColor: "#CE1126", players: placeholderSquad("SCO", "Scotland"), overallRating: 78, attackRating: 78, defenseRating: 78, midfieldRating: 78 },
  { id: "SEN", name: "Senegal", shortCode: "SEN", countryCode: "SN", flag: "🇸🇳", primaryColor: "#007FFF", secondaryColor: "#FFD700", accentColor: "#00FF00", players: placeholderSquad("SEN", "Senegal"), overallRating: 78, attackRating: 78, defenseRating: 78, midfieldRating: 78 },
  { id: "QAT", name: "Qatar", shortCode: "QAT", countryCode: "QA", flag: "🇶🇦", primaryColor: "#8D1B3D", secondaryColor: "#FFF", accentColor: "#000000", players: placeholderSquad("QAT", "Qatar"), overallRating: 77, attackRating: 77, defenseRating: 77, midfieldRating: 77 },
];

export const getTeamById = (id: string): FootballTeam | undefined =>
  WORLD_CUP_2026_TEAMS.find((team) => team.id === id);

export const getTeamPlayers = (teamId: string): FootballPlayer[] => {
  const team = getTeamById(teamId);
  return team ? team.players : [];
};

export const getAllTeams = (): FootballTeam[] => WORLD_CUP_2026_TEAMS;
