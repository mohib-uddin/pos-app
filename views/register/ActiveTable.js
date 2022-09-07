import React,{useState, useEffect, useRef} from 'react';
import { Pressable, Text, View,  Animated,} from 'react-native';
import Modal from "react-native-modal";
import NumericInput from 'react-native-numeric-input'
import { SwipeListView } from 'react-native-swipe-list-view';
import Icon from 'react-native-vector-icons/Ionicons';
import { Input, FAB } from "@rneui/themed";
import {TouchableRipple } from 'react-native-paper';
import EStyleSheet from 'react-native-extended-stylesheet';


const SidebarLeftActiveTable = (props) => {
    const activeHandler = () =>{
        if((newItems.length > 0 || deletedItems.length > 0) || (items.length > 0 && orgGuests != guests)){
            props.updateDatabase(table,items,guests);
        }
        props.handleActivate(null);
        props.view(null)
    }
    const table = props.table;
    const activeTable = props.openTables;
    const activeTableData = (activeTable)?activeTable.filter(obj => obj.name === table)[0]:[];
    const [initialItems, setInitialItems] = useState((activeTableData)?Object.values(activeTableData.items):[]);
    const [items, setItems] = useState((activeTableData)?[...initialItems]:[]);
    const [newItems, setNewItems] = useState([]);
    const [deletedItems, setDeletedItems] = useState([]);
    const [price, setPrice] = useState(0);
    const [modalItem, setModalItem] = useState({});
    const [modalVisible, setModalVisible] = useState(false);
    const [guests, setGuests] = useState((activeTableData)?activeTableData.guests:1);
    const orgGuests = (activeTableData)?activeTableData.guests:1;
    const [guestChanger, setGuestChanger] = useState(false);
    const [TableSwitcher, setTableSwitcher] = useState(false);

   
    const addActiveTableItem = (item) => {
        if(item.deleted) return false;
        const active = newItems.some(newItem => newItem.name === item.name);
        const index = newItems.findIndex(newItem => newItem.name === item.name);
        if(active){
            let item = newItems[index];
            let cItem = {
                name: item.name,
                qty: (parseInt(item.qty)+1),
                price: item.price,
                new: true
            }; 
            newItems[index] = cItem;
            setNewItems(newItems);
        }else{
            let cItem = {
                name: item.name,
                qty: 1,
                price: item.price,
                new: true
            }; 
            setNewItems([cItem,...newItems]);
        }
        setItems([...newItems,...initialItems,...deletedItems]);
    }
    const deleteOneItem = (rowData,rowMap) =>{
        const id = rowData.index;
        const item = rowData.item;
        rowMap[id].closeRow();
        let remove = false;
        // check if new or initial
        if(item.new){
            // new Element
            const newIndex = newItems.findIndex(newItem => newItem.name === item.name);
            if(item.qty > 1){
                item.qty -= 1;
                newItems[newIndex] = item;
                setNewItems([...newItems]);
            }else{
                newItems.splice(newIndex, 1);
                removeRow(id, () =>{setNewItems([...newItems])});
            }
        }else{
            // initial Element
            const initIndex = initialItems.findIndex(newItem => newItem.name === item.name);
            if(item.qty > 1){
                item.qty -= 1;
                initialItems[initIndex] = item;
            }else{
                initialItems.splice(id, 1);
                remove=true;
            }
            let deletedItem = {
                name: item.name,
                qty: -1,
                price: item.price,
                deleted: true,
                new: false
            }; 
            const delIndex = deletedItems.findIndex(newItem => newItem.name === item.name);
            if(delIndex >= 0){
                deletedItem.qty = (parseInt(deletedItems[delIndex].qty)-1);
                deletedItems[delIndex] = deletedItem;
                if(remove){
                    removeRow(id, () =>{
                        setDeletedItems([...deletedItems]);
                        setInitialItems([...initialItems]);
                    });
                }else{
                    setDeletedItems([...deletedItems]);
                    setInitialItems([...initialItems]);
                }
                
            }
            else{
                if(remove){
                    removeRow(id, () => {
                        setDeletedItems([...deletedItems,deletedItem]);
                        setInitialItems([...initialItems]);
                    });
                }else{
                    setDeletedItems([...deletedItems,deletedItem]);
                    setInitialItems([...initialItems]);
                }
                
            }
        }
        
    }    
    const deleteAllItems = (rowData,rowMap) =>{
        const id = rowData.index;
        const item = rowData.item;
        rowMap[id].closeRow();
        // check if new or initial
        if(item.new){
            // new Element
            const newIndex = newItems.findIndex(newItem => newItem.name === item.name);
            newItems.splice(newIndex, 1);
            removeRow(id,() => {setNewItems([...newItems]);});
        }else{
            // initial Element
            const initIndex = initialItems.findIndex(newItem => newItem.name === item.name);
            initialItems.splice(initIndex, 1);

            let deletedItem = {
                name: item.name,
                qty: (item.qty*-1),
                price: item.price,
                deleted: true,
                new: false
            }; 
            const delIndex = deletedItems.findIndex(newItem => newItem.name === item.name);
            if(delIndex >= 0){
                deletedItem.qty = (parseInt(deletedItems[delIndex].qty)+parseInt(deletedItem.qty));
                deletedItems[delIndex] = deletedItem;
                removeRow(id,() => {setDeletedItems([...deletedItems]);setInitialItems([...initialItems]);});
            }
            else{
                removeRow(id,() => {setDeletedItems([...deletedItems,deletedItem]);setInitialItems([...initialItems]);});
            }
        }
        
    }
    const activeTableList = useRef(null);
    const scrollToIndex = () => {
        activeTableList.current.scrollToOffset({ animated: true, offset: 0 });
    }
    useEffect(() => {
        /*(newItems.length >0 || initialItems.length >0 || deletedItems.length >0)? */
        setItems([...newItems,...initialItems,...deletedItems])
        //:null;
        scrollToIndex(0);
    },[newItems, deletedItems]);

    useEffect(() => {
        if(orgGuests != guests && items.length>0){
            props.setGuests(guests,table);
        }
    },[guests]);

    useEffect(() => {
        //calculate Price
        if(items.length >= 1){
            const values = Object.values(items);
            const sum = values.reduce((accumulator, current) => (!current.deleted)?accumulator + (current.qty*current.price):accumulator + 0, 0).toFixed(2).replace(".", ",");
            setPrice(sum);
        }else{
            setPrice(gerPrice(0));
        }
    },[items]);

    const removeRow = (id, func) => {
        Animated.parallel([
            Animated.timing(KBfadeOut[id], {
                toValue: 0,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.timing(KBslideOut[id], {
                toValue: 1,
                duration: 500,
                useNativeDriver: true,
            }),
            Animated.timing(KBhiddenOut[id], {
                toValue: 0,
                duration: 10,
                useNativeDriver: true,
            })
        ]).start(func);
    }
    
    global.setNewItem_Register = (item,table) =>{
        //console.log(item);
        if(item.price == 0){
            setModalItem(item);
            setModalVisible(true);
        }else{
            addActiveTableItem(item);
            setModalItem({});
            setModalVisible(false);
        }
    }
    const engPrice = (price) =>{
        return price = parseFloat(price.replace(",",".")).toFixed(2);
    }
    const gerPrice = (price) =>{
        return price = parseFloat(price).toFixed(2).replace(".",",");
    }
    const absPrice = (price) =>{
        return price*-1
    }
    const KbModalPriceForItem = (props) => {
        const visible = modalVisible;
        const mitem = modalItem;
        const dismiss = () => {
            props.onDismiss();
        }; 
        const createItem = () =>{
            let createModalItem = {
                name: mitem.name+"\n - "+itemName,
                qty: 1,
                price: parseFloat(itemPrice.replace(",",".")).toFixed(2),
                new: true
            }; 
            props.onSubmit(createModalItem);
            setModalItem({});
        }
        const [itemName, setItemName] = useState("");
        const [itemPrice, setItemPrice] = useState(mitem.price);

        return (
            <>
                <View style={[styles.centeredView]}>
                    <Modal 
                    animationType="fade" 
                    transparent={true} 
                    isVisible={visible} 
                    backdropColor={'#000000'}
                    backdropOpacity= {0.8} 
                    avoidKeyboard = {true}
                    hasBackdrop={true}
                    onBackdropPress = {() => dismiss()}
                    backdropTransitionInTiming={0}
                    backdropTransitionOutTiming={0}
                    >
                        <Pressable style={styles.centeredView}>
                            <View style={[styles.modalView,{flex:1, height: "auto", maxHeight: 320}]}>
                                <View>
                                    <Text style={styles.modalText}>{mitem.name} buchen</Text>
                                </View>
                                <View style={{borderWidth:0,flex:1, flexDirection:"row", width:"100%", maxWidth:300, maxHeight:50, justifyContent: "flex-start", alignItems: "center", marginTop:10, padding:0,}}>
                                    <Icon name="text-sharp" size={20} color="#999999" style={{borderWidth:0, }} />
                                    <Input 
                                        style={{flex:1, maxHeight:30, borderWidth:0, marginTop:23, }}
                                        placeholder="Beschreibung"
                                        keyboardType="default"
                                        defaultValue=""
                                        onChangeText={(value)=> setItemName(value)}
                                        clearButtonMode = "while-editing"
                                    />
                                </View>
                                <View style={{borderWidth:0,flex:1, flexDirection:"row", width:"100%", maxWidth:300, maxHeight:50, justifyContent: "flex-start", alignItems: "center", marginTop:10, padding:0,}}>
                                    <Icon name="logo-euro" size={20} color="#999999"/>
                                    <Input 
                                        placeholder="Preis"
                                        style={{flex:1, maxHeight:30, borderWidth:0, marginTop:23, }}
                                        secureTextEntry={false} 
                                        autoFocus={true}
                                        keyboardType="decimal-pad"
                                        defaultValue={(itemPrice)? itemPrice+"":"0,00"}
                                        onChangeText={(value)=> setItemPrice(global.NumberKeyboard(value))}
                                        clearButtonMode = "while-editing"
                                        selectTextOnFocus={true}
                                    />
                                    <FAB title="+/-" overlayColor={"#ffffff"} color={"#9C28B1"} size={"small"} onPress={() => (itemPrice)?setItemPrice(gerPrice(absPrice(engPrice(itemPrice)))): null} />
                                </View>

                                <View style={{flex:1, flexDirection: "row", justifyContent: "center", alignItems: "flex-end", width:"100%", borderWidth:0}}>
                                    <Pressable style={[styles.button, styles.buttonDismiss,{marginRight:10}]} onPress={() => dismiss()} >
                                        <Text style={styles.textStyle}>Abbrechen</Text>
                                    </Pressable>
                                    <Pressable style={[styles.button, styles.buttonSave]} onPress={() => createItem()}>
                                        <Text style={styles.textStyle}>Speichern</Text>
                                    </Pressable>
                                </View>
                            </View>
                        </Pressable>
                    </Modal>
                </View>
            </>
        );
    }
    const receiveModalItem = (NewcreateModalItem) => {
        setModalVisible(!modalVisible);
        let cItem = {
            name: NewcreateModalItem.name,
            qty: 1,
            price: NewcreateModalItem.price,
            new: true
        }; 
        setNewItems([cItem,...newItems]);
    }
    const receiveModalDismiss = () =>{
        setModalItem({});
        setModalVisible(false);
    }
    global.TableSwitcher_Register = (val) =>{
        setTableSwitcher(val);
    }
    useEffect(() => {
        if(TableSwitcher){
            props.view("switchTable");
        }
    },[TableSwitcher]);

    const KBfadeOut = {};
    const KBslideOut = {};
    const KBhiddenOut = {};

    return (
    <>
    <View style={{flex:1, flexDirection: 'column', maxHeight: '100%', height: "100%"}}>
        <Pressable onPress={activeHandler} style={styles.SidebarContainerTopNav}>
            <View style={{maxWidth:30, borderWidth:0,width:30,}}>
                <View style={{flex:0, flexDirection: 'row', height: "100%", alignItems: 'center'}}>
                <Icon name="ios-chevron-back" size={30} color="rgba(162, 28, 175,1)" />
                </View>
            </View>
            <View style={{flex:1, flexDirection:"columns", justifyContent:"center", alignItems: 'center', borderWidth:1, width:180, minWidth:180, borderColor:"#ffffff"}}>
                <Text style={{color:"rgba(162, 28, 175,1)", fontSize: 18,}}>
                Tisch {table}
                </Text>
                <Text style={{color:"rgba(162, 28, 175,1)", fontSize: 12,}}>buchen</Text>
            </View>
        </Pressable>
        <View style={{paddingHorizontal: 10, paddingVertical: 5, backgroundColor: "#E3E3E3", height: 50, minHeight:50, maxHeight:50,flex:1, flexDirection:"row", justifyContent: "center", alignItems: "center", justifyItems: "stretch", overflow: "hidden"}}>
            {TableSwitcher &&
            <Pressable onPress={()=>setTableSwitcher(false)} style={{ borderRightWidth: 1, borderColor:"#ACA6A642", width: "50%", alignItems: "center", justifyItems: "center", margin:5, padding:0, height: 40, minHeight: 40, maxHeight: 40, overflow: "hidden", backgroundColor: "#9C28B1"}}>
                <Icon name="sync-sharp" size={35} color="#FFFFFF" />
               
            </Pressable>
            }
            {!TableSwitcher &&
            <Pressable onPress={()=>setTableSwitcher(true)} style={{ borderRightWidth: 1, borderColor:"#ACA6A642", width: "50%", alignItems: "center", justifyItems: "center", margin:5, height: 40, minHeight: 40, maxHeight: 40, overflow: "hidden"}}>
                <Icon name="sync-sharp" size={23} color="#999999" />
                <Text style={{color: "#999999", fontSize: 12, marginTop:2,  fontWeight: "300"}}>Umbuchen</Text>
            </Pressable>
            }

            <Pressable onPress={()=>setGuestChanger(!guestChanger)} style={{borderWidth:0, width: "50%", alignItems: "center", justifyItems: "center", margin:5, height: 40, minHeight: 40, maxHeight: 40, overflow: "hidden"}}>
                <View style={{backgroundColor: "#999999", marginTop:3, marginBottom:1, height:20, minHeight:20, width:20, minWidth:20, flex:1, justifyContent: "center", alignItems: "center",borderRadius:3, flexGrow:1}} >
                    <Text style={{color: "#ffffff", fontSize: 12, fontWeight:"500"}}>{guests}</Text>
                </View>
                <Text style={{color: "#999999", fontSize: 12, marginTop:4, fontWeight: "300",}}>Gäste</Text>
            </Pressable>
        </View>
        {guestChanger && 
                <NumericInput 
                    initValue={guests} 
                    onChange={value => setGuests(value)} 
                    totalWidth={220} 
                    totalHeight={50} 
                    iconSize={20}
                    step={1}
                    valueType='integer'
                    minValue={1}
                    maxValue={100}
                    textColor='#9C28B1' 
                    iconStyle={{ color: 'white' }} 
                    rightButtonBackgroundColor='#9C28B1' 
                    leftButtonBackgroundColor='#9C28B1'
                />
        }
        <View style={{flex:1, marginBottom: 0, marginTop:5, borderWidth:0}}>
            <SwipeListView
                disableRightSwipe
                style={{flexGrow:1,}}
                data={items}
                keyExtractor={(item, index) => index.toString()} 
                renderItem={({item,index}) => {
                    const name = item.name;
                    const qty = item.qty;
                    const sum = (qty*item.price).toFixed(2).replace(".",",");
                    let textColor = "#666666";
                    if(item.new){
                        textColor ="#6BCA23"
                    }else if(item.deleted){
                        textColor ="#EC3D9D"
                    }
                    let prefix = "";
                    if(item.new){
                        prefix ="+"
                    }
                    let styleDeleted = "";
                    KBfadeOut[index] = new Animated.Value(1);
                    KBslideOut[index] = new Animated.Value(0);
                    KBhiddenOut[index] = new Animated.Value(1);
                    return (
                        <>
                        <Animated.View style={{
                            opacity: KBfadeOut[index],
                            transform: [{
                                translateX: KBslideOut[index].interpolate({
                                                inputRange: [0,1],
                                                outputRange: [0,300]
                                            }),
                            }]
                        }}>
                            {item.deleted == true &&
                                <View style={{width:220, minWidth:220, maxWidth:220,height:25, minHeight:25, maxHeight:25, flex:1, alignItems: "center", justifyContent: "center", color: "#ffffff", backgroundColor: "#EC3D9D"}}>
                                    <Text style={{fontSize: 18, color: "#ffffff", fontWeight: "600"}}>Storniert</Text>
                                </View>
                            }

                            <TouchableRipple borderless={true} underlayColor="#cccccc" rippleColor="#cccccc" onPress={event => addActiveTableItem(item)}>
                                <View style={[{flex:1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomColor: '#E3E3E3', borderBottomWidth: 0, paddingVertical:3, padding: 0, height:70, minHeight: 70, maxHeight:70, backgroundColor: "#ffffff"},styleDeleted]} >
                                        <View style={{flex:1, width:50, minWidth:50, maxWidth:50, height: "100%", paddingHorizontal:5, alignItems:"center", justifyContent: "center", backgroundColor: "#eeeeee"}}>
                                            <Text style={[{fontSize: 12, color: textColor, marginBottom: 3, fontWeight: "600"},styleDeleted]}>{prefix}{qty}</Text>
                                        </View>
                                    <View 
                                    style={
                                        {
                                            flex:2, 
                                            width:100, 
                                            minWidth:100, 
                                            maxWidth:100, 
                                            marginLeft:3,
                                        }
                                    }
                                    >
                                        <Text style={[{fontSize: 13, fontWeight: "600", color: textColor, marginBottom: 3, flexShrink: 1},styleDeleted]}>{name}</Text>
                                    </View>
                                    <View style={{flex:1, minWidth: 70, width:70, maxWidth:70, justifyContent: "flex-end", paddingHorizontal: 5,}}>
                                        <Text style={{fontSize: 12, color: "rgba(162, 28, 175,1)", textAlign: "right", fontWeight: "400", paddingRight: 3}}>{sum} €</Text>
                                    </View>
                                </View>    
                            </TouchableRipple>
                        </Animated.View>
                        </>
                    );
                }}
                renderHiddenItem={ (rowData,rowMap ) => {
                    if(rowData.item.deleted) return false;
                    return (
                        <Animated.View style={{flex:1,zIndex:0,width:220, minWidth:220, maxWidth:220, justifyContent: "center", alignItems:"flex-end", flexDirection: "row", height: 70, minHeight: 70, maxHeight: 70, alignItems:"center", justifyContent: "flex-end", 
                        opacity: KBhiddenOut[rowData.index],
                        }}>
                            <Pressable onPress={() => deleteOneItem(rowData,rowMap )} style={{flex:1, width: 70, minWidth: 70, maxWidth:70, backgroundColor: "#F5CF00", minHeight: 70, maxHeight: 70, height:70, borderWidth:0, alignItems:"center", justifyContent: "center"}}>
                                <Text style={{fontWeight: "600", fontSize:24, color: "#666666"}}>-1</Text>
                            </Pressable>
                            <Pressable onPress={() => deleteAllItems(rowData,rowMap)} style={{flex:1, width: 70, minWidth: 70, maxWidth:70, backgroundColor: "#EC3D9D", minHeight: 70, maxHeight: 70, height:70,alignItems:"center", justifyContent: "center"}}>
                                <Icon name='trash-sharp' color="#ffffff" size={24} />
                            </Pressable>
                        </Animated.View>
                    );
                }}
                leftOpenValue={0}
                rightOpenValue={-160}
                ListEmptyComponent={<EmptyTable />}
                listViewRef={activeTableList}
                useAnimatedList={true}
                closeOnRowBeginSwipe={true}
            />
        </View>
        <View style={[{flex:1, minHeight: 60, height: 60, maxHeight:60, width: 220, minWidth:220, backgroundColor: "#6BCA23", padding: 0, marginBottom:20, flexDirection: "row", overflow: "hidden",marginTop:5},]}>
            <Pressable onPress={()=>{props.updateDatabase(table,items,guests);props.view("checkout")}} style={{borderRightWidth:1, borderRightColor: "#378F0060", flex:1, height: "100%, minHeight: 100%", width:130, minWidth:130,maxWidth:130, alignItems: "center", justifyContent: "center",}}>
                <Text style={{fontSize: 16, color: "#ffffff", fontWeight: "600"}}>Bezahlen</Text> 
            </Pressable>
            <View style={{flex: 1, alignItems: "flex-end", justifyContent: "center", width:90, minWidth:90, maxWidth:90, paddingRight: 10}}>
                <Text style={{fontSize: 16, color: "#ffffff", fontWeight: "600"}}>{price} €</Text> 
            </View>
            
        </View>
    </View>

    <View style={{height: 0, maxHeight: 0, width:0, maxWidth:0,}}>
        {modalItem &&
            <KbModalPriceForItem item={modalItem} onSubmit={receiveModalItem} onDismiss={receiveModalDismiss} visible={modalVisible} />
        }
    </View>

    
    </>
    )
}

const EmptyTable = () =>{
    return(
        <>
        <View style={[{flex:1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomColor: '#E3E3E3', borderBottomWidth: 0, marginBottom:3, paddingHorizontal: 10, height:70, minHeight: 70, maxHeight:70, backgroundColor: "#ffffff"}]} >
            <Text style={{fontSize: 13, color: "#999999"}}>keine Artikel gebucht</Text>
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
      flexGrow: 1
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
      shadowProp: {
        shadowColor: "#171717",
        shadowOffset: {width: 0, height: 6},
        shadowOpacity: 0.6,
        shadowRadius: 2,
        borderWidth: 0
      },
      centeredView: {
        flex: 1,
        justifyContent: "flex-start",
        alignItems: "center",
        marginTop: 0
      },
      modalView: {
        margin: 0,
        backgroundColor: "white",
        borderRadius: 20,
        padding: 15,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 2
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5, 
        minWidth: "50%"
      },
      button: {
        borderRadius: 10,
        padding: 10,
        elevation: 2
      },
      buttonDismiss: {
        backgroundColor: "#555555",
      },
      buttonSave: {
        backgroundColor: "#9C28B1",
      },
      textStyle: {
        color: "white",
        fontWeight: "bold",
        textAlign: "center"
      },
      modalText: {
        marginBottom: 10,
        textAlign: "center",
        fontSize: 30,
        fontWeight: "600",
        color: "#9C28B1"
      }
});
EStyleSheet.build();

export default SidebarLeftActiveTable;