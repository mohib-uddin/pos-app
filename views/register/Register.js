import React,{useState, Component, useEffect, Fragment} from 'react';
import { Pressable, Text, View, SafeAreaView, FlatList, Alert, TouchableWithoutFeedback, KeyboardAvoidingView,Platform} from 'react-native';
import moment from 'moment';
import { Searchbar } from 'react-native-paper';
import Icon from 'react-native-vector-icons/Ionicons';

import EStyleSheet from 'react-native-extended-stylesheet';
import {openTablesData} from '../../datasets/datas';
import SidebarLeftTables from './SidebarTables';
import SidebarLeftCheckout from './SidebarLeftCheckout';
import SidebarLeftActiveTable from './ActiveTable';
import ScreenCategoriesItems from './ScreenCatItems';
import ScreenTables from './ScreenTables';
import Checkout from './Checkout';
import {products} from '../../datasets/datas';

export class Register extends Component {
    constructor(props) {
        super(props);
        this.state = {
            view: null,
            openTables: openTablesData,
            activeTable: null,
            searchActive: false,
            searchQuery: "",
            checkoutPrice: 0,
            checkoutItems: null,
            checkoutTotalItems: null,
            disableCheckoutItems: true,
            checkoutView: null,
            activeInvoice: null,
        };
        this.navigation = props.navigation;
    }

    render() {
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
                            <SidebarLeftTables view={this.changeView} type={this.state.view} navigation={this.props.navigation} openTables={this.state.openTables} handleActivate={this.setActiveTable} />
                        }
                        {  (this.state.activeTable != null && this.state.view != "checkout")&&
                            <SidebarLeftActiveTable view={this.changeView} type={this.state.view} navigation={this.props.navigation} table={this.state.activeTable} openTables={this.state.openTables} handleActivate={this.setActiveTable} updateDatabase={this.updateActiveTableDatabase} setGuests={this.SetGuests} />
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
                                        <SearchResults query={this.state.searchQuery} table={this.state.activeTable} setNewItem={this.setNewItem} addToTable={this.addToTable}/>
                                    </View>
                                </View>

                        }
                        {  (this.state.view == "tables" || this.state.view == null) &&
                            <ScreenTables view={this.state.view} openTables={this.state.openTables} setActiveTable={this.setActiveTable} type={"view"} />
                        }
                        {  this.state.view == "items" &&
                            <ScreenCategoriesItems table={this.state.activeTable} setNewItem={this.setNewItem}/>
                        }
                        {  this.state.view == "checkout" &&
                            <Checkout parent={this} />
                        }
                        {  this.state.view == "switchTable" &&
                             <ScreenTables openTables={this.state.openTables} setActiveTable={this.setActiveTable} type={"changeTable"}  changeTable={this.changeTable} view={this.state.view} />
                        }
                        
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
        const index = openTables.findIndex(table => table.id === this.state.activeTable);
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
          this.setState({searchActive: false});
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
        const payedItems = this.state.checkoutItems;
        // create INVOICE before setting items
        payedItems = [...payedItems.reduce((r, o) => {
            const key = o.name;
            const item = r.get(key) || Object.assign({}, o, {
                qty: 0,
            });
            item.qty += o.qty;
            return r.set(key, item);
        }, new Map).values()];

        let invoice = {
            table: this.state.openTables[index].name,
            value: this.state.checkoutPrice,
            items: payedItems,
            payment: this.state.checkoutView,
            served: global.activeUser.name.split(" ")[0],
            date: moment().format("DD.MM.YYYY HH:mm"),
            month: moment().format("MM"),  
            year: moment().format("YYYY"),  
            name: null,
            email:null,
        };
        this.setState({activeInvoice: invoice});

        // confirm print Invoice??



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
    }
}

const SearchResults = (props) => {
    const query = props.query;
    const table = props.table;
    const addToTable = props.addToTable;
    if(query.length < 3){
        return false;
    }
    const items = products.filter(item => item.name.toLowerCase().includes(query.toLowerCase()) || item.description.toLowerCase().includes(query.toLowerCase())).sort((a, b) => a.name > b.name ? 1 : -1);
    return (
    <>
    <FlatList
        data={items}
        keyExtractor={(item, index) => index.toString()}
        renderItem={(item,index) => {
            let thisItem = item.item;
            return (
                <>
                <Pressable style={{flex:1, width:"100%", flexDirection: "row", justifyContent: "flex-start", alignItems: "center", paddingTop:8, paddingBottom:8, borderBottomWidth:1, borderBottomColor: "#cccccc",}} onPress={()=>addToTable(thisItem,table)}>
                    <View style={{width:170,paddingRight:10}}>
                       <Text style={{fontSize: 13, fontWeight: "600", color: "#9C28B1"}}>{thisItem.name}</Text>
                    </View>
                    <View style={{}}>
                       <Text style={{fontWeight: "500"}}>{parseFloat(thisItem.price).toFixed(2).replace(".",",")} €</Text>
                    </View>
                </Pressable>
                </>
            );
        }}
        style={{marginBottom: 120}}
        ListEmptyComponent={<EmptyTable />}
    />
    </>    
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
      }
});
EStyleSheet.build();

export default Register