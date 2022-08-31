import React,{useState, useEffect} from 'react';
import { Pressable, Text, View, FlatList, Alert, TouchableWithoutFeedback} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import EStyleSheet from 'react-native-extended-stylesheet';


const SidebarLeftTables = (props) => {
    const tablecounter = (props.openTables === null ? 0 : props.openTables.length);
    const activeHandler = (id) =>{
        props.handleActivate(id);
        props.view("items");
    }
    return (
    <>
    <View style={{flex:1, flexDirection: 'column', maxHeight: '100%', height: "100%"}}>
        <View style={styles.SidebarContainerTopNav}>
            <View style={{}}>
                <Pressable onPress={() => props.navigation.navigate('Main')} style={{flex:1, flexDirection: 'row', height: "100%", alignItems: 'center'}}>
                <Icon name="ios-chevron-back" size={30} color="rgba(162, 28, 175,1)" />
                </Pressable>
            </View>
            <View style={{width:180, textAlign: "center", alignItems: "center"}}>
                <Text style={{color: "#ACA6A6", fontSize: 20,}}>
                {props.activeTable == null ? "Tische" : props.activeTable}
                </Text>
            </View>
            <View style={{display: "none"}}>
                <Pressable style={{flex:1, flexDirection: 'row', height: "100%", alignItems: 'center'}}>
                <Icon name="md-add-sharp" size={30} color="rgba(162, 28, 175,1)" />
                </Pressable>
            </View>
        </View>
        <View style={{paddingHorizontal: 10, paddingVertical: 5, backgroundColor: "#E3E3E3"}}>
            <Text style={{fontSize: 11,color: '#666666'}}>Alle Tische ({tablecounter})</Text>
        </View>
        <View style={{marginBottom: 95, marginTop:5, borderWidth:0}}>
            <FlatList
                style={{flexGrow:0,}}
                data={props.openTables}
                keyExtractor={(item, index) => index.toString()}
                renderItem={(tablelist) => {
                    let items = tablelist.item.items;
                    const values = Object.values(items);
                    let sum = 0;
                    values.forEach((item, index) =>{
                        if(!item.deleted){
                            sum += parseInt(item.qty)*parseFloat(item.price);
                        }
                    });
                    sum = sum.toFixed(2).replace(".",",");
                    let id = tablelist.item.name;
                    return (
                        <>
                            <TouchableWithoutFeedback onPress={event => activeHandler(id)}>
                                <View style={{flex:1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomColor: '#E3E3E3', borderBottomWidth: 1, padding: 10}} >
                                    <View>
                                        <Text style={{fontSize: 16, color: "#666666", marginBottom: 3}}>Tisch {tablelist.item.name}</Text>
                                        <Text style={{fontSize: 9, color: "#ACA6A6"}}>bedient von {tablelist.item.served} ({tablelist.item.last})</Text>
                                    </View>
                                    <View style={{flex:"auto", minWidth: 60, width:60, justifyContent: "flex-end"}}>
                                        <Text style={{fontSize: 12, color: "#666666", textAlign: "right", fontWeight: "600"}}>{sum} €</Text>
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

export default SidebarLeftTables;