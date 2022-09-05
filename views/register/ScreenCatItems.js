import React,{useState} from 'react';
import { Pressable, Text, View, FlatList, Alert} from 'react-native';
import MI from 'react-native-vector-icons/MaterialCommunityIcons';
import EStyleSheet from 'react-native-extended-stylesheet';
import {TouchableRipple } from 'react-native-paper';
//import {categories, products} from '../../datasets/datas';

const Folder = (props) => {
  const name = props.name;
  const Class = props.openClass;
  const active = props.openFolder;
  const table = props.table;
  let af="";
  let openFolderStyle = styles.catIconsText;

  if(name==active){
    af = "-open";
    openFolderStyle = styles.openFolder;
  }
  let color = props.color || "#90cdf4";
  let textColor = global.BaseColors.filter(c => c.value==color).map(data => data.color)[0] || "#333333";
  if(props.name=="Favorite-"+Class){
    return (
      <>
        <MI name={"folder"+af+"-outline"} size={140} color="#9C28B1" />
        <View style={[openFolderStyle,{justifyContent: 'center'}]} >
          <MI name="cards-heart" size={30} color="#9C28B1" />
        </View>
      </>
      );
  }else{
    return (
      <>
        <MI name={"folder"+af} size={140} color={color} />
        <View style={openFolderStyle} >
          <Text style={[styles.catIconsFont,{color: textColor}]}>{name}</Text>    
        </View>
      </>
      );
  }

}
let CollapsableList = [];

const Collapsable = (e,cat,table,parent) => {
  const listOfCats = Object.values(e.leadingItem).map(cat => cat.name);
  CollapsableList.push(listOfCats);
  if(listOfCats.includes(cat)){
    return (
      <>
      <View style={{flex:1, margin: 10, minHeight: 100, minWidth:"100%"}}>
        <ItemsList cat={cat} table={table} parent={parent}/>
      </View>
      </>
      );
  }else{
    return null;
  }
}
const getDifference = (array1, array2) => {
  return array1.filter(x => !array2.includes(x));
}
const FooterCollapsable = (DataList,cat,table,parent) => {
  let passed = CollapsableList.flat(1);
  let all = Object.values(DataList).map(cat => cat.name)
  let diff = getDifference(all,passed);
  if(diff.includes(cat)){
    return (
      <>
      <View style={{flex:1, margin: 10, minHeight: "auto", minWidth:"100%", paddingVertical: 20}}>
        <ItemsList cat={cat} table={table} parent={parent} />
      </View>
      </>
      );
  }else{
    return null;
  }
}
const ItemsList = (props) =>{
  let cat = props.cat;
  const table = props.table;
  const addToTable=(item,table) =>{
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
    }
  };
  const products = props.parent.state.products;

  // filter 
  const items = (cat.includes("Favorite-"))? products.filter(item => item.prefered==true && item.visible==true): products.filter(item => item.cat==cat && item.visible== true).sort((a, b) => a.name > b.name ? 1 : -1);
  return(
    <>
    <FlatList
        style={{borderWidth:0, flex:1, justifyContent: "space-between", width:"auto", marginRight: 0, shadowColor: "#000000", shadowOpacity: 0.2, shadowRadius: 4, shadowOffset:{width:5, height:5},padding:10,}}
        data={items}
        keyExtractor={(item, index) => index.toString()}
        numColumns={5}
        renderItem={(item,index) => {
            
            let color = (item.item.color == null || item.item.color == "null" || !item.item.color || item.item.color == "undefined")?"#90cdf4": item.item.color;
            let textColor = global.BaseColors.filter(c => c.value==color).map(data => data.color)[0] || "#333333";
            let thisItem = item.item;
            let rippColor =  global.shadeColor(color,-20);
            let underlay =  global.shadeColor(color,10);
            return (
                <>
                <TouchableRipple borderless={true} underlayColor={underlay} rippleColor={rippColor} style={[styles.productBox,{backgroundColor:color, marginRight: 15, marginBottom: 15,}]} onPress={()=>addToTable(thisItem,table)} onLongPress={() => Alert.alert(item.item.name+" longPressed")}>
                  <View style={{flex:1,}}>
                    <View style={styles.productTitleBox}>
                       <Text style={[styles.productTitle,{color:textColor}]}>{item.item.name}</Text>
                    </View>
                    <View style={styles.productPriceBox}>
                       <Text style={[styles.productPrice,{color:textColor}]}>{parseFloat(item.item.price).toFixed(2).replace(".",",")} €</Text>
                    </View>
                  </View>
                </TouchableRipple>
                </>
            );
        }}
        ListEmptyComponent={<EmptyTable />}
    />
    </>
    
  );
}
const EmptyTable = () =>{
  return(
      <>
      <View style={[{flex:1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomColor: '#E3E3E3', borderBottomWidth: 0, marginBottom:3, paddingHorizontal: 20, height:70, minHeight: 70, maxHeight:70, backgroundColor: "#ffffff"},]} >
          <Text style={{fontSize: 18, color: "#999999"}}>Keine Artikel in dieser Kategorie angelegt</Text>
      </View>    
      </>    
  );
}
const ScreenCategoriesItems = (props) => {
    const table = props.table;
    const parent = props.parent;
    const [itemsClass, setItemsClass] = useState("drinks");
    const [itemsCat, setItemsCat] = useState(null);
    const categories = parent.state.categories;
    const changeItemClass = (itemClass) => {
      setItemsClass(itemClass);
    }

    let originalList = categories.filter(cat => cat.class==itemsClass).sort((a, b) => a.name > b.name ? 1 : -1);
    let DataList = [{"name":"Favorite-"+itemsClass,"class":itemsClass,"color":null}].concat(originalList);
    return (
    <>
    <View style={{flex:1, width: "100%", minWidth: 400, maxWidth: "100%", height: "100%", minHeight: 400, maxHeight: "100%", borderWidth:0, marginBottom: 20, padding: 0}}>
      <View style={{flex:1, flexDirection: "row", width: "100%", minWidth: 400, maxWidth: "100%", height: 50, minHeight: 50, maxHeight: 50, borderBottomWidth: 1, borderBottomColor: "#E3E3E3", backgroundColor:"#EFEFEF",}}>
        <Pressable style={[styles.itemsTopNavigation,(itemsClass=="drinks")? styles.itemsTopNavigationActive :null ]} onPress={() => changeItemClass("drinks")}>
          {
            (itemsClass=="drinks") ? 
            <MI name="beer" size={30} color="rgba(162, 28, 175,1)" />
            : 
            <MI name="beer-outline" size={30} color="#ACA6A6" />
          }
        </Pressable>
        <Pressable style={[styles.itemsTopNavigation,(itemsClass=="food")? styles.itemsTopNavigationActive :null ]} onPress={() => changeItemClass("food")}>
        {
            (itemsClass=="food") ? 
            <MI name="pot-steam" size={30} color="rgba(162, 28, 175,1)" />
            : 
            <MI name="pot-steam-outline" size={30} color="#ACA6A6" />
          }
        </Pressable>
        <Pressable style={[styles.itemsTopNavigation,(itemsClass=="specials")? styles.itemsTopNavigationActive :null ]} onPress={() => changeItemClass("specials")}>
        {
            (itemsClass=="specials") ? 
            <MI name="gift" size={30} color="rgba(162, 28, 175,1)" />
            : 
            <MI name="gift-outline" size={30} color="#ACA6A6" />
          }
        </Pressable>
      </View>
      <View name="content" style={{flex:1, borderWidth:0, marginBottom:20}}>
          <FlatList
              style={{flex:1, width: "100%", marginBottom: 0}}
              data={DataList}
              keyExtractor={(item, index) => index.toString()}
              numColumns={5}
              ItemSeparatorComponent={(e) => Collapsable(e,itemsCat,table,parent)}
              ListFooterComponent={() => FooterCollapsable(DataList, itemsCat,table,parent)}
              renderItem={(cat,index) => {
                  let color = cat.item.color || "#BDE1FA";
                  return (
                      <>
                      <Pressable style={styles.catIcons} onPress={() => setItemsCat(() => {return (itemsCat!=cat.item.name)?cat.item.name:0})}>
                        <Folder name={cat.item.name} color={color} class={cat.item.class} openFolder={itemsCat} openClass={itemsClass} table={table} parent={parent} />
                      </Pressable>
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
      },
      itemsTopNavigation:{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
      },
      itemsTopNavigationActive:{
        backgroundColor: "#ffffff",
      },
      catIcons:{
        width: 155,
        minWidth: 155,
        maxWidth: 155,
        heigth: 120,
        minHeight:120,
        maxHeight: 120,
        borderWidth:0,
        marginRight: 0,
        alignItems: "center",
      },
      catIconsText:{
        position: "absolute",
        flex:1,
        width: 120,
        minWidth: 110,
        maxWidth: 110,
        heigth: 60,
        minHeight:60,
        maxHeight: 60,
        justifyContent: "flex-start",
        alignItems: "center",
        borderWidth: 0,
        bottom:12,
        left: 22
      },
      catIconsFont:{
       color: "#333333",
       fontSize: 14,
       fontWeight: "400",
       textAlign: "center",
      },
      openFolder:{
        position: "absolute",
        flex:1,
        width: 80,
        minWidth: 80,
        maxWidth: 80,
        heigth: 40,
        minHeight:40,
        maxHeight: 40,
        justifyContent: "flex-start",
        alignItems: "center",
        borderWidth: 0,
        bottom:12,
        left: 45
      },
      productBox:{
        width: 140,
        minWidth: 140,
        maxWidth: 140,
        heigth: 120,
        minHeight:120,
        maxHeight: 120,
        borderWidth:0,
        padding: 8,
      },
      productTitleBox:{
        flex:1,
        alignItems: "center",
      },
      productTitle:{
        fontSize: 14,
        fontWeight: "600"
      },
      productPriceBox:{
        flex:0,
        alignItems: "flex-end"
      },
      productPrice:{
        fontWeight: "300",
        fontSize: 14,
      },
});
EStyleSheet.build();

export default ScreenCategoriesItems;