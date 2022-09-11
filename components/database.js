import * as SQLite from "expo-sqlite";
const  openDatabase = (database) => {
    if (Platform.OS === "web") {
      return {
        transaction: () => {
          return {
            executeSql: () => {},
          };
        },
      };
    }
    
    const db = SQLite.openDatabase(database);
    return db;
  }
  const DB = openDatabase("KostbarPOS.db");
  
  export {DB}