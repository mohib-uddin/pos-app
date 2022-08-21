import React,{useState, useEffect} from 'react';
import { Pressable, Text, View, FlatList, Alert, TouchableWithoutFeedback} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import EStyleSheet from 'react-native-extended-stylesheet';


const SidebarLeftCheckout = (props) => {
    
    const parent = props.parent;
    const table = props.table;
    const activeTable = props.openTables;
    const activeTableData = (activeTable)?activeTable.filter(obj => obj.id === table)[0]:[];
    const items = (activeTableData)?Object.values(activeTableData.items):[];
    let createdItems = [];
    items.filter(item => item.deleted != true).forEach(item =>{
        for(let i = 0; i < item.qty; i++){
            createdItems = [...createdItems,{id:null,name:item.name,price:item.price,qty:1,checked:true}];
        }
    });
    createdItems.sort((a, b) => a.name > b.name ? 1 : -1).map((item,index) => {item.id=index});
    const [payableItems, setPayableItems] = useState([]);

    useEffect(() => {
        setPayableItems(createdItems);
    }, [])
    const activeHandler = (id) =>{
        parent.setState({checkoutView:null});
        props.view("items");
    }
    const gerPrice = (price) =>{
        return price = parseFloat(price).toFixed(2).replace(".",",");
    }
    const uncheckAll = () =>{
        if(parent.state.disableCheckoutItems){
            Alert.alert("Bezahlung wurde gestartet. \nEs können keine weiteren Artikel gebucht werden.\nSie müssen vorher den Vorgang abbrechen.");
            return false;
        }
        payableItems.map(item => {
            item.checked = false;
        })
       setPayableItems([...payableItems]);
    }
    const checkAll = () =>{
        if(parent.state.disableCheckoutItems){
            Alert.alert("Bezahlung wurde gestartet. \nEs können keine weiteren Artikel gebucht werden.\nSie müssen vorher den Vorgang abbrechen.");
        }else{
            payableItems.map(item => {
                item.checked = true;
            })
            setPayableItems([...payableItems]);
        }
    }
    const checkHandler = (item) =>{
        if(parent.state.disableCheckoutItems){
            Alert.alert("Bezahlung wurde gestartet. \nEs können keine weiteren Artikel gebucht werden.\nSie müssen vorher den Vorgang abbrechen.");
        }else{
            const newState = payableItems.map(obj => {
                if (obj.id === item.id) {
                return {...obj, checked: !item.checked};
                }
                return obj;
            });
            setPayableItems(newState);
        }
    }
    
    useEffect(() => {
      parent.prepareCheckoutItems(payableItems);
    }, [payableItems])
    
    
    
    return (
    <>
    <View style={{flex:1, flexDirection: 'column', maxHeight: '100%', height: "100%"}}>
        <View style={styles.SidebarContainerTopNav}>
            <View style={{}}>
                <Pressable onPress={() => activeHandler(table)} style={{flex:1, flexDirection: 'row', height: "100%", alignItems: 'center'}}>
                <Icon name="ios-chevron-back" size={30} color="rgba(162, 28, 175,1)" />
                </Pressable>
            </View>
        </View>
        <View style={{paddingHorizontal: 10, paddingVertical: 5, backgroundColor: "#E3E3E3", height: 50, minHeight:50, maxHeight:50,flex:1, flexDirection:"row", justifyContent: "center", alignItems: "center", justifyItems: "stretch", overflow: "hidden"}}>
            <Pressable onPress={()=>checkAll()} style={{ borderRightWidth: 1, borderColor:"#ACA6A642", width: "50%", alignItems: "center", justifyItems: "center", margin:5, padding:0, height: 40, minHeight: 40, maxHeight: 40, overflow: "hidden",}}>
                <Icon name="ios-checkbox" size={25} color="#666666" />
                <Text style={{fontSize:11, color: "#666666"}}>alle wählen</Text>
            </Pressable>
            <Pressable onPress={()=>uncheckAll()} style={{borderWidth:0, width: "50%", alignItems: "center", justifyItems: "center", margin:5, height: 40, minHeight: 40, maxHeight: 40, overflow: "hidden"}}>
                <Icon name="ios-checkbox-outline" size={25} color="#666666" />
                <Text style={{fontSize:11, color: "#666666"}}>keine wählen</Text>
            </Pressable>
        </View>
        
        <View style={{marginBottom: 95, marginTop:5, borderWidth:0}}>
            <FlatList
                style={{flexGrow:0,marginBottom: 25}}
                data={payableItems}
                keyExtractor={(item, index) => index.toString()}
                renderItem={(item, index) => {
                    let icon = (item.item.checked)?<Icon name="ios-checkbox" size={25} color="#9C28B1" />:<Icon name="ios-checkbox-outline" size={25} color="#cccccc" />;
                    return (
                        <>
                            <TouchableWithoutFeedback onPress={event => checkHandler(item.item)}>
                                <View style={[{flex:1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomColor: '#E3E3E3', borderBottomWidth: 0, marginBottom:3, padding: 0, height:70, minHeight: 70, maxHeight:70, backgroundColor: "#ffffff"}]} >
                                        <View style={{flex:1, width:50, minWidth:50, maxWidth:50, height: "100%", paddingHorizontal:5, alignItems:"center", justifyContent: "center", backgroundColor: "#eeeeee"}}>
                                            {icon}
                                        </View>
                                    <View style={{flex:1, width:100, minWidth:100, maxWidth:100, marginLeft:3,}}>
                                        <Text style={[{fontSize: 13, fontWeight: "600", color: "#666666", marginBottom: 3, flexShrink: 1}]}>{item.item.name}</Text>
                                    </View>
                                    <View style={{flex:1, minWidth: 70, width:70, maxWidth:70, justifyContent: "flex-end", paddingHorizontal: 5,}}>
                                        <Text style={{fontSize: 12, color: "rgba(162, 28, 175,1)", textAlign: "right", fontWeight: "400", paddingRight: 3}}>{gerPrice(item.item.price)} €</Text>
                                    </View>
                                </View>    
                            </TouchableWithoutFeedback>
                        </>
                    );
                }}
            />
        </View>
    </View>
    </>
    )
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
      }
});
EStyleSheet.build();

export default SidebarLeftCheckout;