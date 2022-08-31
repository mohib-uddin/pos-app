import React,{useState, Component, useEffect, Fragment} from 'react';
import { Pressable, Text, View, ScrollView, SafeAreaView, FlatList, Alert, TouchableWithoutFeedback, KeyboardAvoidingView,Platform, SectionList} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { TextInput, ToggleButton, RadioButton } from 'react-native-paper';
import DropDown from "react-native-paper-dropdown";


const ContentCategories = (props) => {
  const parent = props.parent;
  const state = props.state;
  const [showDropDown, setShowDropDown] = useState(false);
  const cat = (parent.state.object != null)? parent.state.object : {id:null, name: "", class: "drinks", color: null, order_by: null};
  const New = (parent.state.object === null)?true:false;

  const [newName, setNewName] = useState("");
  const [newClass, setNewClass] = useState("drinks");
  const [newColor, setNewColor] = useState(null);
  const [tmpName, setTmpName] = useState("");

  useEffect(() => {
    if(New){
      setNewName("");
      setTmpName("");
      setNewClass("drinks");
      setNewColor(null);
    }
  }, [New]);
  
  useEffect(() => {
    if(!New){
      setNewName(cat.name);
      setTmpName(cat.name);
      setNewClass(cat.class);
      setNewColor(cat.color);
    }
  }, [cat]);

  useEffect(() => {
    if(newName != "" && newClass != "" && newColor != ""){
      const newCat = {
        id: cat.id,
        name: newName,
        class: newClass,
        color: newColor,
        order_by: cat.order_by
      }    
      if(!parent.compareObjs(cat,newCat) && cat.id != null){
        const existingCats = parent.state.categories.map(data => [{name: data.name, id: data.id}]);
        const thisCatName = existingCats.filter(data => data.name == newCat.name);
        if(thisCatName.length > 0 && thisCatName[0].id != newCat.id) {
          Alert.alert("Diese Kategorie existiert schon.\nWähle einen anderen Namen.");
        }else{
          parent.updateObjects(cat,newCat,state.objectType);
        }
      }
      if(cat.id==null){
        if(parent.state.categories.map(data => data.name).includes(newCat.name)){
          Alert.alert("Diese Kategorie existiert schon.\nWähle einen anderen Namen.");
        }else{
          parent.dbInsertCategories(newCat);
        }
      }
    }
  }, [newName,newClass,newColor]);

  return (
    <Fragment>
      <View style={{height:"100%", width:"100%"}}>
        <View style={{padding:10}}>
          {(cat.name != null && cat.name.length > 2) ? 
          <View>
            <Text style={{fontSize:18, color: "#9C28B1"}}>Kategorie "{newName}" bearbeiten</Text>
          </View>
          :
          <View>
            <Text style={{fontSize:18, color: "#9C28B1"}}>Neue Kategorie anlegen</Text>
          </View>
          } 
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
            <View style={{marginTop:20}}>
              <TextInput
                mode="outlined"
                label="Name"
                value={tmpName}
                onChangeText={text => setTmpName(text)}
                outlineColor="#666666"
                activeOutlineColor="#666666"
                onEndEditing={event => setNewName(tmpName)}
              />
            </View>

            <View style={{marginTop:20}}>
              <DropDown
                label={"Klasse"}
                mode={"outlined"}
                visible={showDropDown}
                showDropDown={() => setShowDropDown(true)}
                onDismiss={() => setShowDropDown(false)}
                value={newClass}
                setValue={(value) => setNewClass(value)}
                list={parent.state.classes}
                activeColor="#9C28B1"
                theme={{ colors: { primary: '#ffffff',underlineColor:'transparent',outlineColor:"#666666",}}}
              />
            </View>

            <View style={{marginTop:20}}>
              <Text>Farbe</Text>
              <FlatList
                data={parent.state.baseColors}
                keyExtractor={(item, index) => item + index}
                renderItem={({ item,index }) => (
                  <Fragment>
                    <Pressable key={index.toString()+"color"} onPress={() => setNewColor(item.value)} >
                      <View style={{height:50, width:50, marginRight:10, backgroundColor: item.value, justifyContent: "center", alignItems: "center"}}>
                        {(item.value==newColor)&&
                          <Icon name="ios-checkmark-circle" size={24} color={item.color} />
                        }
                      </View>
                    </Pressable>
                  </Fragment>
                  )}
                ListFooterComponent={() => (
                    <View style={{width:"100%", height:600,minHeight:600}}>
                        <Text></Text>
                    </View>
                )}
                style={{paddingBottom:20,marginTop:10}}
                numColumns={9}
                columnWrapperStyle={{marginBottom:10}}
                />
            </View>
          </KeyboardAvoidingView>
        </View>
      </View>
    </Fragment>
  )
}

export default ContentCategories