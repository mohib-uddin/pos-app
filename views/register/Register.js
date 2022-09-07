import React,{Component, Fragment} from 'react';
import { Pressable, Text, View, SafeAreaView, FlatList, Alert, KeyboardAvoidingView} from 'react-native';
import moment from 'moment';
import Modal from "react-native-modal";
import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';
import { Searchbar,Button, TextInput, ActivityIndicator } from 'react-native-paper';
import Icon from 'react-native-vector-icons/Ionicons';
import EStyleSheet from 'react-native-extended-stylesheet';
import SidebarLeftTables from './SidebarTables';
import SidebarLeftCheckout from './SidebarLeftCheckout';
import SidebarLeftActiveTable from './ActiveTable';
import ScreenCategoriesItems from './ScreenCatItems';
import ScreenTables from './ScreenTables';
import Checkout from './Checkout';
import { Asset } from 'expo-asset';
import { manipulateAsync } from 'expo-image-manipulator';
import * as MailComposer from 'expo-mail-composer';

export class Register extends Component {
    constructor(props) {
        super(props);
        this.state = {
            view: null,
            openTables: [],
            activeTable: null,
            searchActive: false,
            searchQuery: "",
            checkoutPrice: 0,
            checkoutItems: null,
            checkoutTotalItems: null,
            disableCheckoutItems: true,
            checkoutView: null,
            activeInvoice: {},
            products: [],
            categories: [],
            tables: [],
            areas: [],
            showPrintInvoice: false,
            invoiceNameError: false,
            invoiceMailError: false,
            renderPDF: false,
            options: [],
            tax1: null,
            tax2:null,
        };
        this.navigation = props.navigation;
    }

    componentDidMount() {
        global.db.transaction((tx) => {
            tx.executeSql(
                'SELECT * FROM open_tables',
                null,
                (tx, results) => {
                var len = results.rows.length;
                if (len > 0) {
                    this.setState({openTables:this.cleanedItems(results.rows._array)});
                } else {
                    this.setState({openTables:[]});
                }
                }
            );
        });
        global.db.transaction((tx) => {
            tx.executeSql(
                'SELECT * FROM items',
                null,
                (tx, results) => {
                var len = results.rows.length;
                if (len > 0) {
                    this.setState({products:results.rows._array});
                } else {
                    this.setState({products:[]});
                }
                }
            );
        });
        global.db.transaction((tx) => {
            tx.executeSql(
                'SELECT * FROM categories',
                null,
                (tx, results) => {
                var len = results.rows.length;
                if (len > 0) {
                    this.setState({categories:results.rows._array});
                } else {
                    this.setState({categories:[]});
                }
                }
            );
        });
        global.db.transaction((tx) => {
            tx.executeSql(
                'SELECT * FROM tables',
                null,
                (tx, results) => {
                var len = results.rows.length;
                if (len > 0) {
                    this.setState({tables:results.rows._array});
                } else {
                    this.setState({tables:[]});
                }
                }
            );
        });
        global.db.transaction((tx) => {
            tx.executeSql(
                'SELECT * FROM areas',
                null,
                (tx, results) => {
                var len = results.rows.length;
                if (len > 0) {
                    this.setState({areas:results.rows._array});
                } else {
                    this.setState({areas:[]});
                }
                }
            );
        });
        global.db.transaction((tx) => {
            tx.executeSql(
                'SELECT * FROM options',
                null,
                (tx, results) => {
                var len = results.rows.length;
                if (len > 0) {
                    this.setState({options:results.rows._array, tax1:results.rows._array.filter(row => row.key=="tax1")[0].value, tax2:results.rows._array.filter(row => row.key=="tax2")[0].value});
                } else {
                    this.setState({areas:[]});
                }
                }
            );
        });
    }

    cleanedItems  = (obj) =>{
        obj.forEach((row,index) =>{
            obj[index].items = JSON.parse(row.items);
        })
        return obj;
    }
    updateOpenTables = () =>{
            global.db.transaction((tx) => {
                //console.log("Delete table");
                tx.executeSql(
                    'DELETE FROM open_tables',
                    [],
                    (tx, results) => { 
                        //console.log(results);
                        //console.log("deleted...");
                    },
                );
            });
            this.state.openTables.forEach((table) =>{
                global.db.transaction((tx) => {
                    tx.executeSql(
                        'INSERT INTO open_tables (name,guests,items,served,last) VALUES (?,?,?,?,?)',
                        [table.name, table.guests, JSON.stringify(table.items), table.served, table.last],
                        (tx, results) => { 
                            //console.log(results);
                        },
                    );
                });
            });
    }
    render() {
        //console.log(this.state.activeTable);
        let styleActiveTopTabText = {};
        let styleActiveTopTab = {};
        styleActiveTopTabText = {color: "#ffffff", fontWeight: "500"};
        styleActiveTopTab = {backgroundColor: "rgba(162, 28, 175,1)"};
        return (
            <>
            <SafeAreaView>
                <View style={{flex:1, width: "100%", height:"100%", minHeight:"100%", margin: 0, padding: 0, flexDirection: "row", borderWidth: 0}}>
                    <View name="sidebar" style={{flex:0, flexDirection: "column", width: 220, maxWidth:220, height: "100%", minHeight: "100%", borderRightWidth:1, borderColor:   "#cccccc"}}>
                        { (this.state.activeTable === null) &&
                            <SidebarLeftTables view={this.changeView} type={this.state.view} navigation={this.props.navigation} openTables={this.state.openTables} handleActivate={this.setActiveTable} parent={this} />
                        }
                        {  (this.state.activeTable != null && this.state.view != "checkout")&&
                            <SidebarLeftActiveTable view={this.changeView} type={this.state.view} navigation={this.props.navigation} table={this.state.activeTable} openTables={this.state.openTables} handleActivate={this.setActiveTable} updateDatabase={this.updateActiveTableDatabase} setGuests={this.SetGuests} parent={this} />
                        }
                        {
                            (this.state.view == "checkout")&&
                            <SidebarLeftCheckout view={this.changeView} type={this.state.view} navigation={this.props.navigation} openTables={this.state.openTables} handleActivate={this.setActiveTable} table={this.state.activeTable} updateDatabase={this.updateActiveTableDatabase} parent={this}/>
                        }
                    </View>
                    <View name="content" style={{flex:1, flexDirection: "column", justifyContent: "start", alignItems: "start", paddingBottom:0, marginBottom: 0}}>
                        <View style={{  flex: 1, flexDirection: "row", justifyContent: 'space-between', height: 50, maxHeight: 50, overflow: "hidden", backgroundColor: "#ffffff", paddingHorizontal: 5, alignItems: "center", width: "100%", minWidth: "auto", borderBottomWidth: 1, borderColor: "#cccccc", }}>

                            <Pressable onPress={this.handleLogout}
                                style={[{borderWidth:0, width: "auto", minWidth:100, maxWidth:200,},styles.backBtn]}>
                                <Icon name="person-sharp" size={16} color="rgba(162, 28, 175,1)" />
                                <Text style={{fontWeight: "400", fontSize: 14, color: "rgba(162, 28, 175,1)", marginLeft:4}}>{global.activeUser.name}</Text>
                            </Pressable>
                            {(this.state.view != "checkout") &&
                            <Fragment>
                                <View style={{flex:1, flexDirection: "row", width:300, minWidth:300, maxWidth:300, borderWidth:1, borderColor: "#cccccc", height: 25, minHeight: 25, maxHeight:25, justifyContent: "center", alignItems: "center", alignSelf: "flex-end", margin:0, borderBottomWidth:0, borderTopStartRadius:6, borderTopEndRadius:6}}>
                                    <Pressable style={[{flex:1, width: "100%", minWidth:100, maxWidth:"100%", backgroundColor: "#efefef", height: "100%", minHeight:24, maxHeight:24, alignItems: "center", justifyContent: "center",borderTopStartRadius:5},(this.state.view=="tables" || this.state.view== null)?styleActiveTopTab:{}]} onPress={() => this.changeView("tables")}>
                                        <Text style={[{fontWeight: "300", fontSize: 16, color: "#666666"}, (this.state.view=="tables" || this.state.view== null)?styleActiveTopTabText:{}]}>Tischplan</Text>
                                    </Pressable>
                                    <Pressable  style={[{flex:1, width: "100%", minWidth:100, maxWidth:"100%", backgroundColor: "#efefef", height: "100%", minHeight:24, maxHeight:24, alignItems: "center", justifyContent: "center",borderTopEndRadius:5},(this.state.view=="items")?styleActiveTopTab:{}]}  onPress={() => this.changeView("items")}>
                                        <Text style={[{fontWeight: "300", fontSize: 16, color: "#666666"}, (this.state.view=="items")?styleActiveTopTabText:{}]}>Speisekarte</Text>
                                    </Pressable>
                                </View>

                                <Pressable onPress={this.searchItems}
                                    style={[{borderWidth:0},styles.searchBtn]}>
                                    <Icon name="search-sharp" size={20} color="rgba(162, 28, 175,1)" />
                                </Pressable>
                            </Fragment>
                            }
                        </View>
                        {this.state.searchActive &&
                                <View 
                                    style={{
                                        flex:1, 
                                        width: 250, 
                                        minWidth: 250, 
                                        maxWidth:250, 
                                        height: "100%", 
                                        minHeight: 500, 
                                        backgroundColor:"#ffffff", 
                                        position: "absolute", 
                                        right:0, 
                                        top: 50, 
                                        zIndex: 10,
                                        padding: 10,
                                        shadowColor: "#000000", 
                                        shadowOpacity: 0.2, 
                                        shadowRadius: 4, 
                                        shadowOffset:{width:-3, height:3},
                                        }}>

                                    <View>
                                        <Searchbar
                                        placeholder="Suchen..."
                                        onChangeText={(query) => this.setState({searchQuery:query})}
                                        value={this.state.searchQuery}
                                        autoFocus={true}
                                        style={{backgroundColor: "#ffffff", borderWidth: 0.6, borderRadius: 4, borderColor: "#9C28B1"}}
                                        elevation={0}
                                        inputStyle={{fontSize: 13}}
                                        />
                                    </View>
                                    <View style={{marginTop:10}}>
                                        <SearchResults query={this.state.searchQuery} table={this.state.activeTable} setNewItem={this.setNewItem} addToTable={this.addToTable} parent={this}/>
                                    </View>
                                </View>

                        }
                        {  (this.state.view == "tables" || this.state.view == null) &&
                            <ScreenTables view={this.state.view} openTables={this.state.openTables} setActiveTable={this.setActiveTable} type={"view"} parent={this} />
                        }
                        {  this.state.view == "items" &&
                            <ScreenCategoriesItems table={this.state.activeTable} setNewItem={this.setNewItem} parent={this}/>
                        }
                        {  this.state.view == "checkout" &&
                            <Checkout parent={this} />
                        }
                        {  this.state.view == "switchTable" &&
                             <ScreenTables openTables={this.state.openTables} setActiveTable={this.setActiveTable} type={"changeTable"}  changeTable={this.changeTable} view={this.state.view} parent={this}/>
                        }

                        <InvoiceModal parent={this} />    
                        
                    </View> 
                </View>
            </SafeAreaView>
        </>
        )
    }
    engPrice = (price) =>{
        return price = parseFloat(price.replace(",",".")).toFixed(2);
    }
    gerPrice = (price) =>{
        return price = parseFloat(price).toFixed(2).replace(".",",");
    }
    handleLogout = () => {
        Alert.alert(
            "Abmelden",
            "Willst du dich wirklich aus dem System ausloggen?",
            [
            {
                text: "Abbrechen",
                style: "cancel"
            },
            { text: "Ja", 
            onPress: () => {
                this.navigation.navigate('SplashScreen');
                global.activeUser = null;
            } }
        ]);
    }
    searchItems = () => {
        this.setState({searchActive: !this.state.searchActive});
    }
    setActiveTable = (id) =>{
        this.setState({activeTable: id});
        this.changeView("items");
    }
    updateActiveTableDatabase = (id,items,guests) => {
        let openTables = this.state.openTables;
        if(openTables.findIndex(table => table.name === id) == -1){
            let hours = new Date().getHours(); 
            let min = new Date().getMinutes();
            let newTable = {
                id: id,
                name: id,
                guests: guests,
                items: {},
                served: global.activeUser.name.split(" ")[0],
                last: moment().format("HH:mm")  
            };
            openTables = [newTable,...openTables];
            this.state.openTables = openTables;
            
        }

        const index = openTables.findIndex(table => table.name === id);
        let deletedItems = items.filter(item => item.deleted);
        deletedItems = [...deletedItems.reduce((r, o) => {
            const key = o.name;
            const item = r.get(key) || Object.assign({}, o, {
                qty: 0,
            });
            item.qty += o.qty;
            return r.set(key, item);
        }, new Map).values()];
        items = items.filter(item => item.deleted != true).map(function(item) { 
            delete item.new; 
            return item; 
        });
        
        items = [...items.reduce((r, o) => {
            const key = o.name;
            const item = r.get(key) || Object.assign({}, o, {
                qty: 0,
            });
            item.qty += o.qty;
            return r.set(key, item);
        }, new Map).values()];
        this.state.openTables[index].items = [...items,...deletedItems];
        this.state.openTables[index].served = global.activeUser.name.split(" ")[0];
        this.state.openTables[index].last = moment().format("HH:mm");
        this.state.openTables[index].guests = guests;
        if(items.length == 0){
            this.state.openTables.splice(index,1);
        }

        this.updateOpenTables();
    }
    changeView = (view) =>{
        if(this.state.view == "switchTable"){
            global.TableSwitcher_Register(false);
        }
        this.setState({view: view});
        this.setState({searchActive: false});
    }
    SetGuests = (guests,id) =>{
        if(parseInt(guests)<1){
            return false;
        }
        let openTables = this.state.openTables;
        if(openTables.findIndex(table => table.id === id) == -1){
            let hours = new Date().getHours(); 
            let min = new Date().getMinutes();
            let newTable = {
                id: id,
                name: id,
                guests: guests,
                items: {},
                served: global.activeUser.name.split(" ")[0],
                last: moment().format("HH:mm")  
            };
            openTables = [newTable,...openTables];
            this.state.openTables = openTables;
        }

        const index = openTables.findIndex(table => table.id === id);
        this.state.openTables[index].guests = guests;
    }
    changeTable = (newTable) => {
        let openTables = this.state.openTables;
        const index = openTables.findIndex(table => table.name === this.state.activeTable);
        this.state.openTables[index].id = newTable;    
        this.state.openTables[index].name = newTable;
        this.state.activeTable = newTable;
        this.changeView("items");
        global.TableSwitcher_Register(false);
    }
    addToTable=(item,table) =>{
        if(!table){
          Alert.alert(
            "Kein Tisch gewählt",
            "Wähle erst einen Tisch, um ein Produkt hizuzufügen.",
            [
            {
                text: "OK"
            }
        ]);
        }else{
          // send to table...
          global.setNewItem_Register(item,table);
         // this.setState({searchActive: false});
          this.setState({searchQuery: ""});
        }
    };
    prepareCheckoutItems = (items)=>{
        let total = 0;
        let payForItems = items.filter(item => item.checked==true);
        payForItems.map(item => {
            total += item.price;
        });
        this.setState({checkoutPrice: total, checkoutItems: payForItems, checkoutTotalItems: items});
    }
    getPayment = () => {
        const index = this.state.openTables.findIndex(table => table.id === this.state.activeTable);
        const paymentItems = this.state.checkoutTotalItems.filter(item => item.checked==false);
        const RegPayedItems = this.state.checkoutItems;
        // create INVOICE before setting items
        const payedItems = [...RegPayedItems.reduce((r, o) => {
            const key = o.name;
            const item = r.get(key) || Object.assign({}, o, {
                qty: 0,
            });
            item.qty += o.qty;
            return r.set(key, item);
        }, new Map).values()];

        const invoice = {
            id: null,
            table: this.state.openTables[index].name,
            value: this.state.checkoutPrice,
            tax: (this.state.checkoutPrice - (this.state.checkoutPrice/(1+((parseInt(this.state.tax1))/100)))),
            payment: this.state.checkoutView,
            served: global.activeUser.name,
            date: moment().format("DD.MM.YYYY HH:mm"),
            month: moment().format("MM"),  
            year: moment().format("YYYY"),  
            name: null,
            email:null,
            timestamp: moment().unix()
        };
        this.setState({activeInvoice: invoice});

        global.db.transaction((tx) => {
            tx.executeSql(
                'INSERT INTO invoices ("date","table","items","tax","value","served","month","year","name","email","timestamp","payment") VALUES'+
                ' (?,?,?,?,?,?,?,?,?,?,?,?)',
                [invoice.date, invoice.table, JSON.stringify(invoice.items), invoice.tax, invoice.value, invoice.served,invoice.month, invoice.year, invoice.name, invoice.email, invoice.timestamp, invoice.payment],
                (tx, results) => {
                    this.state.activeInvoice.id = results.insertId;
                    closingPayment();
                },
                (tx, error) => {
                    console.log(error);
                }
            );
        }); 

        const closingPayment = () =>{
            // confirm print Invoice??
            Alert.alert(
                "Bewirtungsbeleg",
                "Soll ein Bewirtungsbeleg gedruckt werden?",
                [
                {
                    text: "Nein",
                    onPress: () => console.log("Cancel Pressed"),
                    style: "cancel"
                },
                { text: "Ja, Beleg erzeugen", onPress: () => {this.setState({showPrintInvoice: true});}}
                ]
            );
            //



            let deletedItems = this.state.openTables[index].items.filter(item => item.deleted);
            deletedItems = [...deletedItems.reduce((r, o) => {
                const key = o.name;
                const item = r.get(key) || Object.assign({}, o, {
                    qty: 0,
                });
                item.qty += o.qty;
                return r.set(key, item);
            }, new Map).values()];
            let items = [...paymentItems.reduce((r, o) => {
                const key = o.name;
                const item = r.get(key) || Object.assign({}, o, {
                    qty: 0,
                });
                item.qty += o.qty;
                return r.set(key, item);
            }, new Map).values()];
            this.state.openTables[index].items = [...items,...deletedItems]; 
            this.setState({checkoutPrice: 0, checkoutItems: [], checkoutTotalItems: [], checkoutView:"main",disableCheckoutItems:false});
            if(items.length == 0){
                this.state.openTables.splice(index,1);
                this.setState({activeTable: null});
                this.changeView("tables");
            }
            else{
                this.changeView("items");
            }
            this.updateOpenTables();
        }
    }
    validateName = (name) =>{
        let filter = /^([a-zA-Z\-\säöüÄÖÜß])+$/;
        if (!filter.test(name)) {
            this.setState({invoiceNameError:true})
        }else{
            this.setState({invoiceNameError:false})
        }
        this.setState({activeInvoice:{...this.state.activeInvoice,name:name}})
    }
    validateEmail = (email) =>{
        let filter = /^([a-zA-Z0-9_\.\-])+\@(([a-zA-Z0-9\-])+\.)+([a-zA-Z0-9]{2,4})+$/;
        if (!filter.test(email)) {
            this.setState({invoiceMailError:true})
        }else{
            this.setState({invoiceMailError:false})
        }
        this.setState({activeInvoice:{...this.state.activeInvoice,email:email}})
    }
    sendInvoice = async () =>{
        const invoice = this.state.activeInvoice;
        global.db.transaction((tx) => {
            tx.executeSql(`UPDATE invoices SET name="${invoice.name}", email="${invoice.email}" WHERE id=${invoice.id}`, 
            [],
                (tx, results) => {
            
                },
                (tx, error) => {
                    console.log(error);
                }
            );
        }); 
        const asset = Asset.fromModule(require('../../assets/logo.png'));
        const image = await manipulateAsync(
            asset.localUri ?? asset.uri,
            [],
            { base64: true }
        );
        const items = this.state.activeInvoice.items.map((item) => {
            return (
                `<tr class="item">
                    <td width="50" align="left">${item.qty}&times;</td>
                    <td align="left">${item.name}</td>
                    <td width="50" align="right">${this.gerPrice(item.price)} €</td>
                    <td width="50" align="right">${this.gerPrice(item.qty*item.price)} €</td>
                </tr>`
            )
        }).join('');
        const htmlContext = `
        <!DOCTYPE html>
            <html>
                <head>
                    <meta charset="utf-8" />
                    <title>Bewirtungsbeleg - Kostbar Oschatz</title>

                    <style>
                        .invoice-box {
                            max-width: 800px;
                            margin: auto;
                            padding: 10px;
                            font-size: 12px;
                            line-height: 18px;
                            font-family: 'Helvetica Neue', 'Helvetica', Helvetica, Arial, sans-serif;
                            color: #555;
                        }

                        .invoice-box table {
                            width: 100%;
                            line-height: inherit;
                            text-align: left;
                        }

                        .invoice-box table td {
                            padding: 5px;
                            vertical-align: top;
                        }

                        /*.invoice-box table tr td:nth-child(2) {
                            text-align: right;
                        }*/

                        .invoice-box table tr.top table td {
                            padding-bottom: 20px;
                        }

                        .invoice-box table tr.top table td.title {
                            font-size: 45px;
                            line-height: 45px;
                            color: #333;
                        }

                        .invoice-box table tr.information table td {
                            padding-bottom: 40px;
                        }

                        .invoice-box table tr.heading td {
                            background: #eee;
                            border-bottom: 1px solid #ddd;
                            font-weight: bold;
                        }

                        .invoice-box table tr.details td {
                            padding-bottom: 20px;
                        }

                        .invoice-box table tr.item td {
                            border-bottom: 1px solid #eee;
                        }

                        .invoice-box table tr.item.last td {
                            border-bottom: none;
                        }

                        .invoice-box table tr.total td:nth-child(2) {
                            border-top: 2px solid #eee;
                            font-weight: bold;
                            margin-top: 8px;
                        }

                        @media only screen and (max-width: 600px) {
                            .invoice-box table tr.top table td {
                                width: 100%;
                                display: block;
                                text-align: center;
                            }

                            .invoice-box table tr.information table td {
                                width: 100%;
                                display: block;
                                text-align: center;
                            }
                        }

                        /** RTL **/
                        .invoice-box.rtl {
                            direction: rtl;
                            font-family: Tahoma, 'Helvetica Neue', 'Helvetica', Helvetica, Arial, sans-serif;
                        }

                        .invoice-box.rtl table {
                            text-align: right;
                        }

                        .invoice-box.rtl table tr td:nth-child(2) {
                            text-align: left;
                        }
                    </style>
                </head>

                <body>
                    <div class="invoice-box">
                        <table cellpadding="0" cellspacing="0" width="800">
                            <tr class="top">
                                <td colspan="2">
                                    <table>
                                        <tr>
                                            <td class="title">
                                                <img src="data:image/jpeg;base64,${image.base64}" style="width: 100%; max-width: 150px" />
                                            </td>
                                            <td align="right">
                                               
                                                <strong>KostBar</strong><br />
                                                Inh. Katja Winkler<br />
                                                Altmarkt 13<br />
                                                04758 Oschatz<br />
                                                USt-IdNr.: DE 319 861 598<br />
                                                <br />
                                                <br />
                                                <br />
                                                Bewirtungsbeleg #: B${this.state.activeInvoice.year}/${this.state.activeInvoice.id}<br />
                                                Vom: ${this.state.activeInvoice.date}<br />
                                                Bediener: ${this.state.activeInvoice.served}<br />
                                                Zahlart: ${this.state.activeInvoice.payment.toUpperCase()}<br />
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>

                            <tr class="information">
                                <td colspan="2">
                                    <table>
                                        <tr>
                                            <td>
                                                <small>Ausgestellt für</small><br />
                                                ${this.state.activeInvoice.name}<br />
                                                ${(this.state.activeInvoice.email != null)?this.state.activeInvoice.email:""}
                                            </td>

                                            <td>
                                               
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>

                            <tr class="heading">
                                <td colspan="2">Bewirtungsbeleg B${this.state.activeInvoice.year}/${this.state.activeInvoice.id}</td>
                            </tr>

                            <tr class="details">
                                <td colspan="2">Tisch ${this.state.activeInvoice.table}</td>
                            </tr>

                            <tr>
                                <td colspan="2" style="padding-left:0, padding-right:0">
                                    <table width="100%">
                                        <tr class="heading">
                                            <td width="50" align="left">Menge</td>
                                            <td align="left">Beschreibung</td>
                                            <td width="50" align="right">Preis</td>
                                            <td width="50" align="right">Gesamt</td>
                                        </tr>
                                        ${items}
                                    </table>
                                </td>
                            </tr>

                            <tr>
                                <td colspan="2">
                                    <table width="100%" cellpadding="0" cellspacing="0">
                                        <tr class="heading">
                                            <td width="" align="left">USt.-Satz</td>
                                            <td align="150">Netto</td>
                                            <td width="150" align="right">USt</td>
                                            <td width="150" align="right">Brutto</td>
                                        </tr>
                                        <tr class="">
                                            <td width="" align="left">${this.state.tax1} %</td>
                                            <td align="150" align="right">${this.gerPrice(this.state.activeInvoice.value-this.state.activeInvoice.tax)}€</td>
                                            <td width="150" align="right">${this.gerPrice(this.state.activeInvoice.tax)}€</td>
                                            <td width="150" align="right">${this.gerPrice(this.state.activeInvoice.value)}€</td>
                                        </tr>
                                        <tr class="heading total">
                                            <td width="" align="left" colspan="3">Gesamt</td>
                                            <td width="150" align="right">${this.gerPrice(this.state.activeInvoice.value)}€</td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>

                            <tr class="details">
                                <td colspan="2"><small><em>Der Gesamtbetrag i.H.v. ${this.gerPrice(this.state.activeInvoice.value)}€ wurde am ${this.state.activeInvoice.date} via ${this.state.activeInvoice.payment.toUpperCase()} erhalten.</em></small></td>
                            </tr>
                        </table>
                    </div>
                </body>
            </html>
        `;
        
        (async () =>{
            this.setState({renderPDF:true})
            const { uri } = await printToFileAsync({
                html:htmlContext,
                base64: false,
                height: 842.4,
                width: 597.6,
                margins: {
                    left: 50,
                    top: 20,
                    right: 20,
                    bottom: 20
                  }
            });
            this.setState({renderPDF:false});
            if(invoice.email != null && invoice.email.length > 4){
                await sendEmail(uri);
            }else{
                await shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
                this.setState({showPrintInvoice: false});
            }
        })();

        const sendEmail = async(file) => {
            var options = {}
            if(file.length < 1){
              Alert.alert("Es wurde kein Beleg gefunden, der versendet werden kann.");  
              return false;
            }else{
              options = {
                subject: "Bewirtungsbeleg für Ihren Besuch in der KostBar Oschatz",
                recipients: [this.state.activeInvoice.email],
                bccRecipients:["m.schroeter@mt-oschatz.de"],
                body: "Vielen Dank für Ihren Besuch in unserer KostBar.<br />Anbei übersenden wir Ihnen den gewünschten Bewirtungsbeleg.<br/><br/>Wir hoffen, Sie haben die Zeit bei uns sehr genossen und besuchen uns gern wieder.<br/><br/>Liebste Grüße,<br/>das KostBar-Team",
                attachments: [file],
                isHtml: true,
            }
            let promise = new Promise((resolve, reject) => {
              MailComposer.composeAsync(options)
                .then((result) => {
                  resolve(result)
                })
                .catch((error) => {
                  reject(error)
                })
              })
            promise.then(
              result => {Alert.alert("E-Mail wurde versandt."); this.setState({showPrintInvoice: false});},
              error => console.log(error)
             )
          }
        }
    }
}

const SearchResults = (props) => {
    const query = props.query;
    const table = props.table;
    const addToTable = props.addToTable;
    const products = props.parent.state.products;
    if(query.length < 3){
        return false;
    }
    const items = products.filter(item => item.name.toLowerCase().includes(query.toLowerCase()) || item.description.toLowerCase().includes(query.toLowerCase())).sort((a, b) => a.name > b.name ? 1 : -1);
    return (
    <>
    <KeyboardAvoidingView behavior='padding' > 
        <FlatList
            data={items}
            keyExtractor={(item, index) => index.toString()}
            renderItem={(item,index) => {
                let thisItem = item.item;
                return (
                    <>
                    <Pressable style={{flex:1, width:"100%", flexDirection: "row", justifyContent: "flex-start", alignItems: "center", paddingTop:8, paddingBottom:8, borderWidth:0.7, borderColor: "#cccccc",minHeight:50, marginBottom:5,borderRadius:6}} onPress={()=>addToTable(thisItem,table)}>
                        <View style={{width:170,paddingHorizontal:10}}>
                            <Text style={{fontSize: 13, fontWeight: "600", color: "#9C28B1"}}>{thisItem.name}</Text>
                        </View>
                        <View style={{}}>
                            <Text style={{fontWeight: "500", color: "#333333"}}>{parseFloat(thisItem.price).toFixed(2).replace(".",",")} €</Text>
                        </View>
                    </Pressable>
                    </>
                );
            }}
            style={{marginBottom: 150}}
            ListEmptyComponent={<EmptyTable />}
        />
    </KeyboardAvoidingView>
    </>    
    )
}

const InvoiceModal = (props) =>{
    const parent = props.parent;
    
    return (
        <Fragment>
                <Modal 
                isVisible={parent.state.showPrintInvoice}
                avoidKeyboard={true}
                onBackdropPress={() => props.parent.setState({showPrintInvoice: false})}
                style={{backgroundColor: "transparent", justifyContent: "center", alignItems: "center"}} 
                >   
                    <View style={{width:550, backgroundColor: "#ffffff", padding:20, borderRadius:20}}>
                        <Text style={{fontSize:18, color: "#9C28B1", textAlign: "center", fontWeight: "600"}}>Bewirtungsbeleg über {parent.gerPrice(parent.state.activeInvoice.value)} €</Text>
                        <View style={{width:400, marginVertical:30, marginHorizontal:60,justifyContent: 'center',}}>
                            <View style={{marginBottom: 10}}>
                                <TextInput 
                                mode={"outlined"} 
                                label={"Name des Bewirteten"} 
                                outlineColor={"#9C28B1"}
                                activeOutlineColor={"#9C28B1"}
                                keyboardType={"default"}
                                onChangeText={value => parent.validateName(value)}
                                error={parent.state.invoiceNameError}
                                autoFocus={true}
                                />
                            </View>
                            <View>
                                <TextInput 
                                mode={"outlined"} 
                                label={"E-Mail des Bewirteten"} 
                                outlineColor={"#9C28B1"}
                                activeOutlineColor={"#9C28B1"}
                                keyboardType={"email-address"}
                                onChangeText={value => parent.validateEmail(value)}
                                error={parent.state.invoiceMailError}
                                autoCapitalize = 'none'
                                />
                            </View>
                        </View>
                        {!(parent.state.renderPDF) ?
                        <View style={{alignItems: "flex-end"}}>
                            <Button 
                                onPress={() => parent.sendInvoice()}
                                mode={"contained"}
                                buttonColor="#9C28B1"
                                style={{width: 140, marginRight: 60}}
                                disabled={(parent.state.invoiceMailError || parent.state.invoiceNameError)?true:false}
                            >
                                Absenden
                            </Button>
                        </View>
                        :
                        <View style={{alignItems: "center"}}>
                            <ActivityIndicator animating={true} color={"#9C28B1"} style={{marginBottome:10}} size={"large"} />
                            <Text style={{textAlign:"center", fontSize: 16, color: "#9C28B1"}}>Beleg wird erstellt...</Text>
                        </View>
                        }
                    </View>
                </Modal>
           
        </Fragment>    
    )

}

const EmptyTable = () =>{
    return(
        <>
        <View style={[{flex:1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomColor: '#E3E3E3', borderBottomWidth: 0, marginBottom:3, paddingHorizontal: 20, height:70, minHeight: 70, maxHeight:70, backgroundColor: "#ffffff"},]} >
            <Text style={{fontSize: 14, color: "#999999"}}>Keine Artikel gefunden</Text>
        </View>    
        </>    
    );
  }

const styles = EStyleSheet.create({
    containerTopNav: {
      flex: 1,
      flexDirection: "row",
      justifyContent: 'center',
      height: 50,
      maxHeight: 50,
      overflow: "hidden",
      backgroundColor: "#ffffff",
      padding: 5,
      alignContent: "center",
      alignItems: "center",
      width: "100%",
      minWidth: "auto",
      borderBottomWidth: 1,
      borderColor: "#cccccc",
    },
    backBtn:{
      Display: "flex",
      flexDirection: "row",
      flex: "auto",
      rowGap: 3,
      padding: 5,
      flexGrow: 0
    },
    searchBtn:{
      Display: "flex",
      flexDirection: "column",
      padding: 5,
      marginLeft: 10
    },
    SidebarContainerTopNav: {
        flex: 1,
        flexDirection: "row",
        justifyContent: 'space-between',
        height: 50,
        maxHeight: 50,
        minHeight: 50,
        overflow: "hidden",
        backgroundColor: "#ffffff",
        padding: 5,
        alignItems: "center",
        width: "100%",
        minWidth: "auto",
        borderBottomWidth: 1,
        borderColor: "#cccccc",
      },
      page: {
        flexDirection: 'row',
        backgroundColor: '#E4E4E4'
      },
      section: {
        margin: 10,
        padding: 10,
        flexGrow: 1
      }
});
EStyleSheet.build();

export default Register