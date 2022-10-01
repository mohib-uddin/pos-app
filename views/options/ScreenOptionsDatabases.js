import React, { Component, Fragment, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, Alert, TouchableHighlightBase, DevSettings } from 'react-native';
import {ActivityIndicator, Card, Title, Paragraph, Button, FAB,Portal} from "react-native-paper";
import Icon from 'react-native-vector-icons/Ionicons';
import MI from 'react-native-vector-icons/MaterialCommunityIcons';
import {DB, deleteDatabase, installDatabase, secret, API} from "../../components/database";
import { shareAsync } from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import * as MailComposer from 'expo-mail-composer';
import * as DocumentPicker from 'expo-document-picker';
import moment from 'moment';
import axios from "axios";

class ScreenOptionsDatabases extends Component {
  constructor(props) {
    super(props);
    this.state = {
        databases: [],
        datasets: [],
        loaded: false,
        refreshed: false,
        fabOpen: false,
        fabExport: false,
        dbMD5: null,
        dbtime: null,
    };
    this.navigation = props.navigation;

    this.pluralize = (singular, plural, count) => {
        return (count==1)?singular:plural;
    } 

    this.fabStageChange = () =>{
        this.setState({fabOpen: !this.state.fabOpen});
    }

    this.databaseCompare = (dbName) =>{
        return (this.state.databases.filter(db => db.name == dbName).length > 0)?true:false;
    }

    this.loadDatabase = () => {
        DB.transaction((tx) => {
            tx.executeSql(
                "SELECT name FROM sqlite_master WHERE type='table'",
                [],
                (_, result) => {
                    const dbs = result.rows._array.filter(row => row.name != "sqlite_sequence");
                    this.setState({databases:dbs});
                    dbs.map(database => {
                        const dbName = database.name;
                        DB.transaction((tx) => {
                            tx.executeSql(
                                `SELECT * FROM ${dbName}`,
                                [],
                                (_, result) => {
                                    this.setState({datasets:{...this.state.datasets,[dbName]:result.rows._array},loaded:true})
                                },
                                (_, error) => {console.log(error)},
                            );
                        });
                    });
                    
                },
                (_, error) => {console.log(error)},
            );
        });
    }
    this.fabActions = () =>{
        if(!this.state.fabExport){
            return [
                {
                    icon: () => <MI name={"database-arrow-right"} size={24} color="#ffffff" />,
                    label: 'Datenbank sichern',
                    labelTextColor: "#059669",
                    style:{backgroundColor: "#059669"},
                    small: true,
                    onPress: () => {this.exportSharer();global.wait(20).then(() => this.setState({fabOpen:true}));},
                },
                {
                    icon: () => <MI name={"database-arrow-left"} size={24} color="#ffffff" />,
                    label: 'Datenbank wiederherstellen',
                    labelTextColor: "#0284c7",
                    style:{backgroundColor: "#0284c7"},
                    onPress: () => this.importHandler(),
                },
                {
                    icon: () => <MI name={"database-refresh"} size={24} color="#ffffff" />,
                    label: 'Datenbank zurücksetzen',
                    labelTextColor: "#db2777",
                    style:{backgroundColor: "#db2777"},
                    onPress: () => this.deleteHandler(),
                },
            ]
        }else{
            return [
                {
                    icon: () => <MI name={"share-variant"} size={24} color="#ffffff" />,
                    label: 'Teilen',
                    labelTextColor: "#065f46",
                    style:{backgroundColor: "#065f46"},
                    small: true,
                    onPress: () => this.exportHandler("share"),
                },
                {
                    icon: () => <MI name={"email"} size={24} color="#ffffff" />,
                    label: 'E-Mail',
                    labelTextColor: "#075985",
                    style:{backgroundColor: "#075985"},
                    onPress: () =>  this.exportHandler("email"),
                },
                {
                    icon: () => <MI name={"server-network"} size={24} color="#ffffff" />,
                    label: 'API',
                    labelTextColor: "#9d174d",
                    style:{backgroundColor: "#9d174d"},
                    onPress: () =>  this.exportHandler("server"),
                },
            ]
        }
    }
    this.analyseDB = async () =>{
         this.dbFile = await FileSystem.getInfoAsync( FileSystem.documentDirectory + 'SQLite/KostbarPOS.db',{md5:true});
         this.setState({dbMD5: this.dbFile.md5, dbtime: moment.unix(this.dbFile.modificationTime).format("DD.MM.YYYY HH:mm:ss")})
    }
    this.analyseDB();
  }

  componentDidMount() {
    this.loadDatabase();
    this.deleteHandler = () =>{
        Alert.alert(
            "Datenbanken wiederherstellen",
            "Es werden die Werkseinstellungen der KostBar geladen.\nTische, Bereiche, Kategorien, Produkte und Synchronisationsdaten werden gelöscht.",
            [
                {
                text: "Cancel",
                onPress: () => {},
                style: "cancel"
                },
                { text: "OK", onPress: () => {deleteDatabase(); installDatabase().then(() => this.loadDatabase());}}
            ]
        );
    }
    this.exportSharer = () =>{
        this.setState({fabExport: true});
    }
    this.exportHandler = async (type=share) =>{
        this.setState({fabExport: false, fabOpen: false});
        const uri = FileSystem.documentDirectory + 'SQLite/KostbarPOS.db';
        if(type=="share"){
            this.setState({loaded:false});
            await shareAsync(uri, { UTI: '.db', mimeType: 'application/x-sqlite3' });
            this.setState({loaded:true});
        }else if(type=="email"){
            let options = {
                subject: "Datenbank-Export von KostbarPOS",
                recipients: ["m.schroeter@mt-oschatz.de"],
                body: "Datensicherung ...",
                attachments: [uri],
                isHtml: true,
            };
            let promise = new Promise((resolve, reject) => {
                MailComposer.composeAsync(options)
                  .then((result) => {
                    resolve(result)
                  })
                  .catch((error) => {
                    reject(error)
                  })
            });
            promise.then(
            result => {Alert.alert("E-Mail wurde versandt.")},
            error => console.log(error)
            )
        }else if(type=="server"){
            // API to Server
             const res = await axios.post(
                API+"/importDB",
                {service:"API Testdata"},
                {
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ThisIsMyKostBar217620',
                    },
                });
             console.log(res.data);
            
        }
    }

    this.importHandler = async () =>{
        let result = await DocumentPicker.getDocumentAsync({type: "*/*"});
        let original = await FileSystem.getInfoAsync( FileSystem.documentDirectory + 'SQLite/KostbarPOS.db');
        if(result?.type == "success"){
            // check extension
            if(result.name == "KostbarPOS.db"){
                if(original.exists){
                    // delete original
                    await FileSystem.deleteAsync(FileSystem.documentDirectory + 'SQLite/KostbarPOS.db')
                }
                await FileSystem.moveAsync({from: result.uri, to: FileSystem.documentDirectory + 'SQLite/KostbarPOS.db'});
                Alert.alert(
                    "Datenbank erstellt",
                    "Datenbank wurde wiederhergestellt.\n\nDas System muss neu gestartet werden.",
                    [
                      { text: "OK", onPress: () => DevSettings.reload()}
                    ]
                  );
                
            }else{
                Alert.alert('Der Dateiname entspricht nicht dem Datenbanknamen "KostbarPOS.de".');
                return false;
            }
        }
    }
  }
  render() {
    return (
        <Fragment>
            {!this.state.loaded &&
                <View style={{width:"100%", height: "100%", justifyContent: "center", alignItems: "center"}}>
                    <ActivityIndicator animating={true} color="#a21caf" size={"large"} style={{marginTop:0}} />
                </View>
            }
            <View style={{padding:10}}>
                <ScrollView>
                    <View name="row" style={{flexDirection: "row", flexWrap: "wrap"}}>
                        <View style={{margin:20, flex:1}}>
                            <Card mode="elevated">
                                <Card.Content>
                                    <Title>Benutzer</Title>
                                    <Paragraph>{this.state.datasets.users?.length} {this.pluralize("Datensatz","Datensätze",this.state.datasets.users?.length)}</Paragraph>
                                    {this.databaseCompare("users")?<Badge>Verbunden</Badge>:<Badge color="#be185d">nicht verbunden</Badge>}
                                </Card.Content>
                            </Card>
                        </View>
                        <View style={{margin:20, flex:1}}>
                            <Card mode="elevated">
                                <Card.Content>
                                    <Title>Raumbereiche</Title>
                                    <Paragraph>{this.state.datasets.areas?.length} {this.pluralize("Datensatz","Datensätze",this.state.datasets.areas?.length)}</Paragraph>
                                    {this.databaseCompare("areas")?<Badge>Verbunden</Badge>:<Badge color="#be185d">nicht verbunden</Badge>}
                                </Card.Content>
                            </Card>
                        </View>
                        <View style={{margin:20, flex:1}}>
                            <Card mode="elevated">
                                <Card.Content>
                                    <Title>Tische</Title>
                                    <Paragraph>{this.state.datasets.tables?.length} {this.pluralize("Datensatz","Datensätze",this.state.datasets.tables?.length)}</Paragraph>
                                    {this.databaseCompare("tables")?<Badge>Verbunden</Badge>:<Badge color="#be185d">nicht verbunden</Badge>}
                                </Card.Content>
                            </Card>
                        </View>
                    </View>
                    <View name="row" style={{flexDirection: "row"}}>
                        <View style={{margin:20, flex:1}}>
                            <Card mode="elevated">
                                <Card.Content>
                                    <Title>Kategorien</Title>
                                    <Paragraph>{this.state.datasets.categories?.length} {this.pluralize("Datensatz","Datensätze",this.state.datasets.categories?.length)}</Paragraph>
                                    {this.databaseCompare("categories")?<Badge>Verbunden</Badge>:<Badge color="#be185d">nicht verbunden</Badge>}
                                </Card.Content>
                            </Card>
                        </View>
                        <View style={{margin:20, flex:1}}>
                            <Card mode="elevated">
                                <Card.Content>
                                    <Title>Artikel</Title>
                                    <Paragraph>{this.state.datasets.items?.length} {this.pluralize("Datensatz","Datensätze",this.state.datasets.items?.length)}</Paragraph>
                                    {this.databaseCompare("items")?<Badge>Verbunden</Badge>:<Badge color="#be185d">nicht verbunden</Badge>}
                                </Card.Content>
                            </Card>
                        </View>
                        <View style={{margin:20, flex:1}}>
                            <Card mode="elevated">
                                <Card.Content>
                                    <Title>offene Tische</Title>
                                    <Paragraph>{this.state.datasets.open_tables?.length} {this.pluralize("Datensatz","Datensätze",this.state.datasets.open_tables?.length)}</Paragraph>
                                    {this.databaseCompare("open_tables")?<Badge>Verbunden</Badge>:<Badge color="#be185d">nicht verbunden</Badge>}
                                </Card.Content>
                            </Card>
                        </View>
                    </View>
                    <View name="row" style={{flexDirection: "row"}}>
                        <View style={{margin:20, flex:1}}>
                            <Card mode="elevated">
                                <Card.Content>
                                    <Title>Rechnungen</Title>
                                    <Paragraph>{this.state.datasets.invoices?.length} {this.pluralize("Datensatz","Datensätze",this.state.datasets.invoices?.length)}</Paragraph>
                                    {this.databaseCompare("invoices")?<Badge>Verbunden</Badge>:<Badge color="#be185d">nicht verbunden</Badge>}
                                </Card.Content>
                            </Card>
                        </View>
                        <View style={{margin:20, flex:1}}>
                            <Card mode="elevated">
                                <Card.Content>
                                    <Title>offene Posten</Title>
                                    <Paragraph>{this.state.datasets.opos?.length} {this.pluralize("Datensatz","Datensätze",this.state.datasets.opos?.length)}</Paragraph>
                                    {this.databaseCompare("opos")?<Badge>Verbunden</Badge>:<Badge color="#be185d">nicht verbunden</Badge>}
                                </Card.Content>
                            </Card>
                        </View>
                        <View style={{margin:20, flex:1}}>
                            <Card mode="elevated">
                                <Card.Content>
                                    <Title>Optionen</Title>
                                    <Paragraph>{this.state.datasets.options?.length} {this.pluralize("Datensatz","Datensätze",this.state.datasets.options?.length)}</Paragraph>
                                    {this.databaseCompare("options")?<Badge>Verbunden</Badge>:<Badge color="#be185d">nicht verbunden</Badge>}
                                </Card.Content>
                            </Card>
                        </View>
                    </View>
                </ScrollView>
                <View>
                    <Portal>
                        <FAB.Group
                        open={this.state.fabOpen}
                        icon={this.state.fabOpen ? () => <MI name={"database"} size={24} color="#ffffff" /> : () => <MI name={"database-outline"} size={24} color="#ffffff" />}
                        actions={this.fabActions()}
                        onStateChange={this.fabStageChange}
                        onPress={() => {
                            if (this.state.fabExport) {
                            // do something if the speed dial is open
                                this.setState({fabExport:false})
                            }
                        }}
                        style={{padding:20,}}
                        backdropColor={"#ffffff"}
                        fabStyle={{backgroundColor: "#9C28B1", width:50, height:50, borderRadius: "50%", justifyContent: "center", alignItems: "center"}}
                        />
                    </Portal>
                </View>
                <Text style={{marginTop:30, color: "#666666"}}>Datenbank ({this.state.dbMD5}) vom {this.state.dbtime}</Text>
            </View>
      </Fragment>
    );
  }
}

const Badge = (props) =>{
    const color = props.color || "#6BCA23";
    return (
        <View style={{flex:1, flexDirection: "row", justifyContent: "flex-end", alignItems: "center", marginTop:20}}>
            <View style={{backgroundColor: color,padding:4, marginRight:10, borderRadius: "50%"}}><Icon name={"ios-checkmark-sharp"} size={14} color={global.shadeColor(color,-60)}/></View>
            <Text style={{color: global.shadeColor(color,-60)}}>{props.children}</Text>
        </View>
        );
}

export default ScreenOptionsDatabases;
