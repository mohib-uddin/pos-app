import React,{useState, Component, useEffect, Fragment} from 'react';
import { Pressable, Text, View, ScrollView, SafeAreaView, FlatList, Alert, TouchableWithoutFeedback, KeyboardAvoidingView,Platform, SectionList} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Portal, TextInput, ToggleButton, RadioButton, Switch } from 'react-native-paper';
import DropDown from "react-native-paper-dropdown";
import NumberFormat from 'react-number-format';

const ContentProducts = (props) => {
  const parent = props.parent;
  const state = props.state;
  const [showDropDown, setShowDropDown] = useState(false);
  const item = (parent.state.object != null)? parent.state.object : {
    barcode: "",
    cat: state.sidebarDescription,
    color: "",
    description: "",
    id: null,
    name: "",
    order_by: null,
    prefered: false,
    price: 0.00,
    short: "",
    tax1: 19,
    tax2: 19,
    visible: true,
  };
  const New = (parent.state.object === null)?true:false;

  const [newBarcode, setNewBarcode] = useState("");
  const [newCat, setNewCat] = useState(null);
  const [newColor, setNewColor] = useState(null);
  const [newDescription, setNewDescription] = useState("");
  const [newName, setNewName] = useState("");
  const [newPrefered, setNewPrefered] = useState(false);
  const [newPrice, setNewPrice] = useState(0.00);
  const [newShort, setNewShort] = useState("");
  const [newVisible, setNewVisible] = useState(true);
  const [newTax1, setNewTax1] = useState(null);
  const [newTax2, setNewTax2] = useState(null);

  const [tmpName, setTmpName] = useState("");
  const [tmpDescription, setTmpDescription] = useState("");
  const [tmpShort, setTmpShort] = useState("");
  const [tmpPrice, setTmpPrice] = useState(0.00);


  useEffect(() => {
    if(New){
      setNewBarcode("");
      setNewCat(state.sidebarDescription);
      setNewColor(null);
      setNewDescription("");
      setNewName("");
      setNewPrefered(false);
      setNewPrice(0.00);
      setNewShort("");
      setNewVisible(true);
      setTmpName("");
      setTmpDescription("");
      setTmpShort("");
      setTmpPrice(0.00);
      setNewTax1(19);
      setNewTax2(19);
    }
  }, [New]);
  
  useEffect(() => {
    if(!New){
      setNewBarcode(item.barcode);
      setNewCat(item.cat);
      setNewColor(item.color);
      setNewDescription(item.description);
      setNewName(item.name);
      setNewPrefered(item.prefered);
      setNewPrice(item.price);
      setNewShort(item.short);
      setNewVisible(item.visible);
      setTmpName(item.name);
      setTmpDescription(item.description);
      setTmpShort(item.short);
      setTmpPrice(item.price);
    }
  }, [item]);

  useEffect(() => {
    if(newName != "" && newCat != "" && newPrice != null){
      const newItem = {
        barcode: newBarcode,
        cat: newCat,
        color: newColor,
        description: newDescription,
        id: item.id,
        name: newName,
        order_by: item.order_by,
        prefered: newPrefered,
        price: newPrice,
        short: newShort,
        tax1: item.tax1,
        tax2: item.tax2,
        visible: newVisible,
      }    

      
      if(!parent.compareObjs(item,newItem) && item.id != null){
        const existingItems = parent.state.items.map(data => [{name: data.name, id: data.id}]);
        const thisItemName = existingItems.filter(data => data.name == newItem.name);
        if(thisItemName.length > 0 && thisItemName[0].id != newItem.id) {
          Alert.alert("Es existiert bereits ein Artikel mit diesem Namen.\nWähle einen anderen Namen.");
        }else{
          parent.updateObjects(item,newItem,state.objectType);
          //console.log("saved...");
        }
      }
      if(item.id==null){
        if(parent.state.items.map(data => data.name).includes(newItem.name)){
          Alert.alert("Es existiert bereits ein Artikel mit diesem Namen.\nWähle einen anderen Namen.");
        }else{
          parent.dbInsertItems(newItem);
        }
      }
    }
  }, [newName,newCat,newColor,newPrice, newShort, newBarcode, newPrefered, newVisible,newDescription]);

  const NumberKeyboard = (num) => {
      if(num == "" || num=="NaN"){
          num = "0.00";
      }
      if(num.toString().length < 1){
          num = "0.00";
      }else{
          num = (parseInt(num.replace(/[^0-9]/g, ''))/100).toFixed(2);
      }
      return num;
  }
  return (
    <Fragment>
      <ScrollView style={{height:"100%", width:"100%"}} >
        <View style={{padding:10}}>
          {(item.name != null && item.name.length > 2) ? 
          <View>
            <Text style={{fontSize:18, color: "#9C28B1"}}>Artikel "{newName}" bearbeiten</Text>
          </View>
          :
          <View>
            <Text style={{fontSize:18, color: "#9C28B1"}}>Neue Kategorie anlegen</Text>
          </View>
          } 
          <KeyboardAvoidingView>
            <View style={{marginTop:20}}>
              <TextInput
                mode="outlined"
                label="Name"
                value={tmpName}
                onChangeText={text => setTmpName(text)}
                outlineColor="#666666"
                activeOutlineColor="#666666"
                onEndEditing={event => {
                  setNewName(tmpName);if(newShort==""){setTmpShort(tmpName); setNewShort(tmpName)}}}
              />
            </View>
            <View style={{marginTop:20}}>
              <DropDown
                label={"Kategorie"}
                mode={"outlined"}
                visible={showDropDown}
                showDropDown={() => setShowDropDown(true)}
                onDismiss={() => setShowDropDown(false)}
                value={newCat}
                setValue={(value) => setNewCat(value)}
                list={parent.state.categories.sort((a, b) => a.name > b.name).map(data => ({label: data.name, value: data.name}))}
                activeColor="#9C28B1"
                theme={{ colors: { primary: '#ffffff',underlineColor:'transparent',outlineColor:"#666666",}}}
              />
            </View>
            <View style={{marginTop:20}}>
              <TextInput 
                mode="outlined"
                label="Preis"
                placeholder="Preis"
                secureTextEntry={false} 
                autoFocus={false}
                keyboardType="decimal-pad"
                value={parent.gerPrice(tmpPrice)}
                defaultValue={"0.00"}
                onChangeText={(amount)=> setTmpPrice(NumberKeyboard(amount))}
                clearButtonMode = "while-editing"
                selectTextOnFocus={true}
                outlineColor="#666666"
                activeOutlineColor="#666666"
                onEndEditing={event => setNewPrice(tmpPrice)}
              />
            </View>
            <View style={{marginTop:20}}>
              <TextInput
                mode="outlined"
                label="Produktbeschreibung"
                value={tmpDescription}
                onChangeText={text => setTmpDescription(text)}
                outlineColor="#666666"
                activeOutlineColor="#666666"
                onEndEditing={event => setNewDescription(tmpDescription)}
                multiline={true}
                numberOfLines={4}
              />
            </View>
            <View style={{marginTop:20}}>
              <TextInput
                mode="outlined"
                label="Kurzbezeichnung"
                value={tmpShort}
                onChangeText={text => setTmpShort(text)}
                outlineColor="#666666"
                activeOutlineColor="#666666"
                onEndEditing={event => setNewShort(tmpShort)}
              />
            </View>

            <View style={{marginTop:20, flexDirection: "row", justifyContent: "space-between"}}>
              <Text>Sichtbar?</Text>
              <Switch 
                value={(newVisible)?true:false} 
                onValueChange={() => setNewVisible(!newVisible)} 
                color="#9C28B1"
              />
            </View>
            <View style={{marginTop:20, flexDirection: "row", justifyContent: "space-between"}}>
              <Text>Favorit?</Text>
              <Switch 
                value={(newPrefered)?true:false} 
                onValueChange={() => setNewPrefered(!newPrefered)} 
                color="#9C28B1"
              />
            </View>

            <View style={{marginTop:20}}>
              <Text>Farbe</Text>
              <View style={{flexDirection:"row",flexWrap:true,marginBottom:50, justifyContent:"flex-start", width:700}}>
                {
                  
                  parent.state.baseColors.map((item,index) => {
                    //console.log(newColor+" => "+item.value);
                    return(
                      <Fragment key={index.toString()+"color"}>
                        <Pressable onPress={() => setNewColor(item.value)} style={{width:"11.11%", marginBottom:5}}>
                              <View style={{height:70, width:70, marginRight:5, backgroundColor: item.value, justifyContent: "center", alignItems: "center"}}>
                                {(item.value==newColor)&&
                                  <Icon name="ios-checkmark-circle" size={24} color={item.color} />
                                }
                              </View>
                            </Pressable>
                      </Fragment>
                    )
                  })
                }
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </ScrollView>
    </Fragment>
  )
}

export default ContentProducts
