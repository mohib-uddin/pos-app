import React,{useState, Component, useEffect, Fragment} from 'react';
import { Pressable, Text, View, SafeAreaView, FlatList, Alert, TouchableWithoutFeedback, KeyboardAvoidingView,Platform} from 'react-native';
import Modal from "react-native-modal";
import { Searchbar, Dialog, Portal, Button, RadioButton, TextInput, ActivityIndicator, Snackbar } from 'react-native-paper';
import DropDown from "react-native-paper-dropdown";
import ModalDropdown from 'react-native-modal-dropdown';
import Icon from 'react-native-vector-icons/Ionicons';
import EStyleSheet from 'react-native-extended-stylesheet';
import SidebarCategories from './SidebarCategories';
import SidebarProducts from './SidebarProducts';
import ContentMain from './ContentMain';
import ContentCategories from './ContentCategories';
import ContentProducts from './ContentProducts';
import Animated, {AnimatedLayout,SlideInRight,SlideInLeft, Layout} from 'react-native-reanimated';

export class Products_Main extends Component {
  constructor(props) {
    super(props);
    this.state = {
      view: "categories",
      viewDescription: "",
      sidebarDescription: "Warengruppen",
      sidebar: "categories",
      sidebarCat: null,
      object: null,
      objectType: null,
      categories: [],
      items: [],
      baseColors:[],
      classes: [],
      showDeleteModal: false,
      deleteObject: null,
      snackbar: null,
    };
    this.navigation = props.navigation;
  }

  loadItems = () =>{
    return new Promise((resolve, reject) => {
      global.db.transaction((tx) => {
          tx.executeSql(
              "SELECT * FROM items",
              [],
              (_, result) => {resolve(result.rows._array); this.setState({items: result.rows._array})},
              (_, error) => reject(error),
          );
      });
    });
  }
  loadCategories = () =>{
    return new Promise((resolve, reject) => {
      global.db.transaction((tx) => {
          tx.executeSql(
              "SELECT * FROM categories",
              [],
              (_, result) => {resolve(result.rows._array); this.setState({categories: result.rows._array})},
              (_, error) => reject(error),
          );
      });
    });
  }
  getUniqueClasses = () =>{
    const cats = this.state.categories;
    const uniqueClasses = [... new Set(cats.map(data => data.class))]
    this.setState({classes: uniqueClasses});

  }
  loadBase = async() => {
    await this.loadCategories();
    await this.loadItems();
    this.getUniqueClasses();
    let BaseColors = global.BaseColors;
    let cls = [];
    (this.state.classes).forEach(cl => {
      cls = [...cls, {label:cl.toUpperCase(),value:cl}]
    })
    this.setState({baseColors: BaseColors,classes:cls});
  };
  componentDidMount() {
    this.loadBase();
  }
  orderedObject = (obj) =>{
    return Object.keys(obj)
    .sort()
    .reduce((acc, key) => ({
        ...acc, [key]: obj[key]
    }), {})
  }
  compareObjs = (obj1,obj2) => {
    return JSON.stringify(this.orderedObject(obj1))===JSON.stringify(this.orderedObject(obj2));
  }
  setObject = (id,type) =>{
    if(type==="category"){
      // categories...
      let item = this.state.categories.filter(c => c.id==id);
      (item.length>0)? item= item[0]: item=null;
      this.setState({
        object:item,
        objectType:"category",
        view: "editCategory",
        viewDescription: (item != null)?item.name:"Neue Kategorie",
      });
    }else{
      // items...
      let item = this.state.items.filter(i => i.id==id);
      (item.length>0)? item= item[0]: item=null;
      this.setState({
        object:item, 
        objectType:"item",
        view: "editItem",
        viewDescription: (item != null)?item.name:"Neuer Artikel",
      });
    }
  }
  setSidebar = (cat) =>{
    this.setState({
      sidebarCat:cat,
      sidebar: "items", 
      sidebarDescription:cat,
      view:"categories"
    });
  }
  dbUpdateCategories = (object) => {
    return new Promise((resolve, reject) => {
      global.db.transaction((tx) => {
          tx.executeSql(
              `UPDATE categories SET name="${object.name}", class="${object.class}", color="${object.color}" WHERE id=${object.id}`,
              [],
              (_, result) => {
                resolve(result);
                // console.log(result);
              },
              (_, error) => {
                reject(error);
                // console.log(error)
              },
          );
      });
    });
  }
  dbUpdateItems = (object) => {
    return new Promise((resolve, reject) => {
      global.db.transaction((tx) => {
          tx.executeSql(
              `UPDATE items SET 
                barcode="${object.barcode}",
                visible=${object.visible},
                prefered=${object.prefered},
                color="${object.color}",
                cat="${object.cat}",
                tax2=${object.tax1},
                tax1=${object.tax2},
                price=${object.price},
                description="${object.description}",
                short="${object.short}",
                name="${object.name}" 
              WHERE id=${object.id}`,
              [],
              (_, result) => {
                resolve(result);
                //console.log(result);
              },
              (_, error) => {
                reject(error);
                //console.log(error)
              },
          );
      });
    });
  }
  dbUpdateItemsOnCategoryChange = (old, object) => {
    return new Promise((resolve, reject) => {
      global.db.transaction((tx) => {
          tx.executeSql(
              `UPDATE items SET cat='${object.name}' WHERE (cat LIKE '${old.name}')`,
              [],
              (_, result) => {
                resolve(result);
                //console.log(result.rowsAffected);
              },
              (_, error) => {
                reject(error);
                //console.log(error)
              },
          );
      });
    });
  }
  dbInsertCategories = (object) => {
    return new Promise((resolve, reject) => {
      global.db.transaction((tx) => {
          tx.executeSql(
              `INSERT INTO categories(
                color,
                class,
                name
            )
            VALUES (
                '${object.color}',
                '${object.class}',
                '${object.name}'
            )`,
              [],
              (_, result) => {
                resolve(result);
                this.loadCategories().then(() => 
                  this.setObject(result.insertId,"category")
                );
              },
              (_, error) => {
                reject(error);
                // console.log(error)
              },
          );
      });
    });
  }
  dbInsertItems = (object) => {
    return new Promise((resolve, reject) => {
      global.db.transaction((tx) => {
          tx.executeSql(
              `INSERT INTO items (
                barcode,
                visible,
                prefered,
                color,
                cat,
                tax2,
                tax1,
                price,
                description,
                short,
                name
            )
            VALUES (
                "${object.barcode}",
                ${object.visible},
                ${object.prefered},
                "${object.color}",
                '${object.cat}',
                ${object.tax2},
                ${object.tax1},
                ${object.price},
                '${object.description}',
                '${object.short}',
                '${object.name}'
            )`,
              [],
              (_, result) => {
                resolve(result);
                this.loadItems().then(() => 
                  this.setObject(result.insertId,"item")
                );
              },
              (_, error) => {
                reject(error);
                // console.log(error)
              },
          );
      });
    });
  }
  dbDeleteCategory = async (object) => {
    Alert.alert(
      "Kategorie löschen",
      "Willst du '"+object.name+"' wirklich löschen?",
      [
        {
          text: "Abbrechen",
          style: "cancel"
        },
        { text: "OK", onPress: async () => {this.checkItemsFromDeletedCategory(object)} }
      ]
    );
  }
  dbDeleteItem = async (object) => {
    Alert.alert(
      "Artikel löschen",
      "Willst du '"+object.name+"' wirklich löschen?",
      [
        {
          text: "Abbrechen",
          style: "cancel"
        },
        { text: "OK", onPress: async () => {this.runDeleteItem(object)} }
      ]
    );
  }
  checkItemsFromDeletedCategory = async (object) => {
    // check if cat is empty
    let thisCat = this.state.items.filter(item => (item.cat == object.name));
    if(thisCat.length >0){
      this.setState({deleteObject: object, showDeleteModal:true});
    }else{
      await this.runDeleteCategory(object);
      await this.loadCategories();
    }
  }
  runDeleteCategory = (object) =>{
    return new Promise((resolve, reject) => {
      global.db.transaction((tx) => {
          tx.executeSql(
              `DELETE FROM categories WHERE id=${object.id}`,
              [],
              (_, result) => {
                resolve(result.rows._array);
                this.setState({
                  view: "categories",
                  sidebarDescription: "Warengruppen",
                  sidebar: "categories",
                  viewDescription: "",
                  activeCat: null,
                  activeItem: null,
                })
              },
              (_, error) => reject(error),
          );
      });
    });
  }
  runDeleteItem = (object) =>{
    return new Promise((resolve, reject) => {
      global.db.transaction((tx) => {
          tx.executeSql(
              `DELETE FROM items WHERE id=${object.id}`,
              [],
              (_, result) => {
                resolve(result.rows._array);
                this.setSidebar(this.state.sidebarCat);
                this.loadItems();
                this.setState({viewDescription: ""})
              },
              (_, error) => reject(error),
          );
      });
    });
  }
  runDeleteItemsFromCategory = (object) =>{
    return new Promise((resolve, reject) => {
      global.db.transaction((tx) => {
          tx.executeSql(
              `DELETE FROM items WHERE cat LIKE "${object.name}"`,
              [],
              (_, result) => {
                resolve(result.rows._array);
                this.setState({
                  view: "categories",
                  sidebarDescription: "Warengruppen",
                  sidebar: "categories",
                  viewDescription: "",
                  activeCat: null,
                  activeItem: null,
                })
              },
              (_, error) => reject(error),
          );
      });
    });
  }
  updateObjects = async (old,object,type) => {
    if(type==="category"){
      await this.dbUpdateCategories(object);
      await this.dbUpdateItemsOnCategoryChange(old, object);
      this.setState({snackbar:{text:"Kategorie gespeichert", color:"#6BCA23"}})
    }else{
      await this.dbUpdateItems(object);
      this.setState({snackbar:{text:"Artikel gespeichert", color:"#6BCA23"}})
    }
    await this.loadCategories();
    await this.loadItems();
    this.setState({viewDescription:object.name});
  }
  mergeAndDelete = async (object,target) =>{
    const thisTarget = this.state.categories.filter(c => c.name==target)[0];
    if(target.length >0){
      await this.dbUpdateItemsOnCategoryChange(object, thisTarget);
      await this.runDeleteCategory(object);
      await this.loadCategories();
      await this.loadItems();
      this.setState({deleteObject: null, showDeleteModal:false});
      this.setState({snackbar:{text:"Kategorie gelöscht", color:"#6BCA23"}})
    }else{
      Alert.alert("Ziel-Kategorie nicht gefunden.")
    }
  }
  deleteAndDelete = async (object) =>{
    await this.runDeleteItemsFromCategory(object);
    await this.runDeleteCategory(object);
    await this.loadCategories();
    await this.loadItems();
    this.setState({deleteObject: null, showDeleteModal:false});
    this.setState({snackbar:{text:"Kategorie gelöscht", color:"#6BCA23"}})
  }
  engPrice = (price) =>{
    return price = parseFloat(price.replace(",",".")).toFixed(2);
  }
  gerPrice = (price) =>{
    return parseFloat(price*1).toFixed(2).replace(".",",");
  }
  render() {
    return (
      <Fragment>
        <SafeAreaView style={{flex:1, flexDirection: 'row'}}>
          <View style={{flex:1, width:300, minWidth: 300, maxWidth:300, height: "100%", minHeight: "100%", borderRightWidth:0.6, borderRightColor: "#cccccc", overflow: "hidden"}}>
            <Animated.View 
              entering={SlideInLeft.duration(200)}
              layout={Layout}
            > 
            {(this.state.sidebar=="categories")?
                <SidebarCategories parent={this}  state={this.state}/>
              :
                <SidebarProducts parent={this}  state={this.state}/>
             }  
            </Animated.View>
          </View>
          <View style={{flex:1, height: "100%", minHeight: "100%",borderWidth:0}}>
            <View style={{flex:1, flexDirection:"row", height:50, minHeight:50, maxHeight:50, borderBottomWidth:0.6, borderBottomColor: "#cccccc", justifyContent: "center", alignItems: "center"}}>
              <Text style={{fontSize:18, color: "#666666", fontWeight: "500"}}>{this.state.viewDescription}</Text>
            </View>
            <Animated.View 
              entering={SlideInRight.duration(200)}
              layout={Layout}
            > 
              {(this.state.view == "categories" || this.state.view == null || this.state.view == "itemsList") && 
                <ContentMain parent={this} />
              }
              {(this.state.view == "editCategory") && 
                <ContentCategories parent={this} state={this.state} />
              }
              {(this.state.view == "editItem") && 
                <ContentProducts parent={this}  state={this.state} />
              }
            </Animated.View>
          </View>
          {this.state.deleteObject!= null &&
            <Portal>
              <DeleteModal parent={this} />
            </Portal>
          }
          {this.state.snackbar != null &&
            <Snackbar
                  visible={(this.state.snackbar != null)?true:false}
                  duration={3000}
                  action={{
                      // label: 'X',
                      // onPress: () => {
                      //     this.setState({snackbar:null});
                      // }
                  }}
                  onDismiss= {() => this.setState({snackbar:null})}
                  style={{backgroundColor: this.state.snackbar.color,}}
                  theme={{ colors: {surface: (this.state.snackbar.textColor)?this.state.snackbar.textColor:"#333333"},}}
                  >
                   {this.state.snackbar.text}
              </Snackbar>
            }
        </SafeAreaView>
      </Fragment>
    )
  }
}

const DeleteModal = (props) =>{
  const object = props.parent.state.deleteObject;
  const parent = props.parent;
  const [mergeType, setMergeType] = useState(null);
  const [newCategory, setNewCategory] = useState("");
  return (
      <Fragment>
              <Modal 
              isVisible={parent.state.showDeleteModal}
              avoidKeyboard={true}
              onBackdropPress={() => parent.setState({showDeleteModal: false})}
              style={{backgroundColor: "transparent", justifyContent: "center", alignItems: "center"}} 
              >   
                  <View style={{width:550, backgroundColor: "#ffffff", padding:20, borderRadius:20}}>
                      <Text style={{fontSize:18, color: "#9C28B1", textAlign: "center", fontWeight: "600"}}>{object && object.name} löschen</Text>
                      <View style={{marginVertical:30,justifyContent: 'center',}}>
                          <Text>Es gibt noch {parent.state.items.filter(item => item.cat == object.name).length} Produkte in dieser Kategorie.</Text>
                          <Text>Sollen diese mit gelöscht oder in eine andere Kategorie verschoben werden?</Text>
                      </View>

                      <View>
                        <RadioButton.Group onValueChange={newValue => setMergeType(newValue)} value={mergeType}>
                          <View style={{flexDirection: "row", height:35, alignItems: "center",}}>
                            <RadioButton value="delete" style={{marginRight:10, borderWidth:0.4, bordercolor: "#9C28B1"}} status="checked" color="#9C28B1" uncheckedColor="#cccccc"/>
                            <Button type="text" onPress={() => setMergeType("delete")} textColor="#666666">Produkte ebenfalls löschen</Button>
                          </View>
                          <View style={{flexDirection: "row", height:35, alignItems: "center",}}>
                            <RadioButton value="merge"  style={{marginRight:10, borderWidth:0.4, bordercolor: "#9C28B1"}} color="#9C28B1" uncheckedColor="#cccccc"/>
                            <Button type="text" onPress={() => setMergeType("merge")} textColor="#666666">Produkte verschieben</Button>
                          </View>
                        </RadioButton.Group>
                        
                        { mergeType == "merge" &&
                        <View style={{marginTop:10,marginBottom:20, borderRadius:6, borderWidth: 0.6, borderColor: "#666666", padding:5}}>
                          <ModalDropdown 
                            options={parent.state.categories.filter(c => c.name != object.name).map(data => data.name).sort()}
                            isFullWidth={true}
                            defaultIndex={0}
                            style={{paddingTop:5, paddingBottom:5, fontSize:14}}
                            textStyle={{fontSize:14, color: "#9C28B1", fontWeight:"600"}}
                            defaultTextStyle={{}}
                            defaultValue={"Wähle eine Kategorie..."}
                            dropdownTextStyle={{fontSize:14, color: "#666666"}}
                            dropdownTextHighlightStyle={{color: "#9C28B1"}}
                            onSelect={(inde,value) => setNewCategory(value)}
                            
                            />
                        </View>
                        }

                      </View>
                      
                      <View style={{alignItems: "flex-end", borderWidth:0}}>
                        <Button 
                                onPress={() => (mergeType == "merge")?parent.mergeAndDelete(object,newCategory):parent.deleteAndDelete(object)}
                                mode={"contained"}
                                buttonColor="#9C28B1"
                                style={{minWidth: 140, marginRight:0}}
                                disabled={false}
                            >
                               {mergeType == "merge" && "Verschieben &"} Löschen
                            </Button>
                      </View>
                  </View>
              </Modal>
      </Fragment>    
  )
}

export default Products_Main