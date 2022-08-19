import React,{useState, Component, useEffect} from 'react';
import { Pressable, Text, View, SafeAreaView, FlatList, Alert, TouchableWithoutFeedback, KeyboardAvoidingView,Platform} from 'react-native';
import moment from 'moment';
import Icon from 'react-native-vector-icons/Ionicons';
import EStyleSheet from 'react-native-extended-stylesheet';
import {openTablesData} from '../../datasets/datas';
import SidebarLeftTables from './SidebarTables';
import SidebarLeftActiveTable from './ActiveTable';
import ScreenCategoriesItems from './ScreenCatItems';
import ScreenTables from './ScreenTables';



export class Register extends Component {
    constructor(props) {
        super(props);
        this.state = {
            view: null,
            openTables: openTablesData,
            activeTable: null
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
                        {this.state.activeTable === null ?
                            <SidebarLeftTables view={this.changeView} type={this.state.view} navigation={this.props.navigation} openTables={this.state.openTables} handleActivate={this.setActiveTable} />
                            :
                            <SidebarLeftActiveTable view={this.changeView} type={this.state.view} navigation={this.props.navigation} table={this.state.activeTable} openTables={this.state.openTables} handleActivate={this.setActiveTable} updateDatabase={this.updateActiveTableDatabase} setGuests={this.SetGuests} />
                        }
                    </View>
                    <View name="content" style={{flex:1, flexDirection: "column", justifyContent: "start", alignItems: "start", paddingBottom:0, marginBottom: 0}}>
                        <View style={{  flex: 1, flexDirection: "row", justifyContent: 'space-between', height: 50, maxHeight: 50, overflow: "hidden", backgroundColor: "#ffffff", paddingHorizontal: 5, alignItems: "center", width: "100%", minWidth: "auto", borderBottomWidth: 1, borderColor: "#cccccc", }}>

                            <Pressable onPress={this.handleLogout}
                                style={[{borderWidth:0, width: "auto", minWidth:100, maxWidth:200,},styles.backBtn]}>
                                <Icon name="person-sharp" size={16} color="rgba(162, 28, 175,1)" />
                                <Text style={{fontWeight: "400", fontSize: 14, color: "rgba(162, 28, 175,1)", marginLeft:4}}>{global.activeUser.name}</Text>
                            </Pressable>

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

                        </View>
                        
                        {  (this.state.view == "tables" || this.state.view == null) &&
                            <ScreenTables view={this.state.view} openTables={this.state.openTables} setActiveTable={this.setActiveTable} type={"view"} />
                        }
                        {  this.state.view == "items" &&
                            <ScreenCategoriesItems table={this.state.activeTable} setNewItem={this.setNewItem}/>
                        }
                        {  this.state.view == "checkout" &&
                            <View style={{margin:30,}}>
                                <Text>Kasse & Bezahlen</Text>
                            </View>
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
        Alert.alert(
            "Suchen",
            "Deine Suche nach XYZ",
            [
            { text: "Ja"}
        ]);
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