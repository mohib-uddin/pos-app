import React,{useState, Component, useEffect, Fragment} from 'react';
import { Pressable, Text, View, SafeAreaView, FlatList, Alert, TouchableWithoutFeedback, KeyboardAvoidingView,Platform, ScrollView} from 'react-native';
import Modal from "react-native-modal";
import { Searchbar, Dialog, Portal, Button, RadioButton, TextInput, ActivityIndicator, Snackbar, List, Provider } from 'react-native-paper';
import DropDown from "react-native-paper-dropdown";
import ModalDropdown from 'react-native-modal-dropdown';
import Icon from 'react-native-vector-icons/Ionicons';
import MI from 'react-native-vector-icons/MaterialCommunityIcons';
import FI from 'react-native-vector-icons/Foundation';
import EStyleSheet from 'react-native-extended-stylesheet';
import Animated, {AnimatedLayout,SlideInRight,SlideInLeft, Layout} from 'react-native-reanimated';

class ReportsInvoiceArchiv extends Component {
  constructor(props) {
    super(props);
    this.state = {
      filter:null,
      invoices:[],
      filterType: null,
      filterValue: null,
      showDropDown: false,
      showDropDown2: false,
    };
    this.navigation = props.navigation;
  }

  componentDidMount() {
    this.loadBase();
  }
  loadInvoices = () =>{
    return new Promise((resolve, reject) => {
      global.db.transaction((tx) => {
          tx.executeSql(
              "SELECT * FROM invoices Order By timestamp DESC",
              [],
              (_, result) => {
                resolve(result.rows._array); 
                this.setState({invoices: this.cleanedItems(result.rows._array)});
              },
              (_, error) => {
                reject(error);
              },
          );
      });
    });
  }
  loadBase = async() => {
    await this.loadInvoices();
  };
  cleanedItems  = (obj) =>{
    obj.forEach((row,index) =>{
        obj[index].items = JSON.parse(row.items);
    })
    return obj;
  }
  gerPrice = (price) =>{
    return parseFloat(price*1).toFixed(2).replace(".",",");
  }
  InvoiceObj = (props) => {
    const obj = props.arg;
    let bgColor = (obj.payment=="paypal")?"#bae6fd":"#bbf7d0";
    let logoColor = (obj.payment=="paypal")?"#0ea5e9":"#16a34a";
    let Logo = (obj.payment=="paypal")?<FI name="paypal" size={40} color={logoColor} style={{marginRight:20,marginTop:4}} />:<MI name="cash-check" size={40} color={logoColor} style={{marginRight:20,marginTop:4}} />;
    return(
      <Fragment>
        <List.Item
          title={`Tisch ${obj.table} vom ${obj.date}`}
          description={`${obj.items.length} Artikel für ingesamt ${this.gerPrice(obj.value)} Euro, bezahlt per ${obj.payment.toUpperCase()}`}
          left={props => Logo}
          right={props => <Icon name="ios-chevron-forward-sharp" size={30} color="#66666670" style={{marginRight:10,marginTop:10}} />}
          titleEllipsizeMode={"tail"}
          style={{borderBottomWidth:0.6, borderBottomColor: "#cccccc", flex:1, width:"100%", alignItems: "center", marginBottom:3, backgroundColor:bgColor}}
          onPress={() => this.navigation.navigate('ReportsInvoice',{ invoice:obj})}
        />
      </Fragment>
      );
  }


  render() {
    let filterVal = [];
    if(this.state.filterType == "payment"){
      filterVal = [... new Set(this.state.invoices.map(data => data.payment))].map(data => Object({label:data.toUpperCase(),value:data}))
    }else if(this.state.filterType == "table"){
      filterVal = [... new Set(this.state.invoices.map(data => data.table))].sort().map(data => Object({label:data,value:data}))
    }else if(this.state.filterType == "month"){
      filterVal = [... new Set(this.state.invoices.map(data => data.month))].sort().map(data => Object({label:data.toString(),value:data}))
    }else if(this.state.filterType == "year"){
      filterVal = [... new Set(this.state.invoices.map(data => data.year))].sort().map(data => Object({label:data.toString(),value:data}))
    }
    return (
      <Fragment>
        <SafeAreaView style={{height: "100%", width: "100%"}}>
          <View style={[styles.containerTopNav,{flex:0}]}>
            <Pressable onPress={() => this.navigation.goBack()}
              style={styles.backBtn}>
              <Icon name="ios-chevron-back-sharp" size={20} color="rgba(162, 28, 175,1)" />
              <Text style={{fontSize:13,color:"#9C28B1", fontWeight:"600"}}>zurück</Text>
            </Pressable>
            <View style={{flex:1, alignItems: "center"}}>
              <Text style={{fontSize:18, color:"#9C28B1", fontWeight:"600"}}>Rechnungsarchiv {(this.state.filter)?this.state.filter.title:null}</Text>
            </View>
          </View>
          <View style={{paddingHorizontal:30,paddingVertical:10,flexDirection:"row"}}>
            <View style={{width:300,}}>
              <DropDown
                  label={"Filter nach"}
                  mode={"outlined"}
                  visible={this.state.showDropDown}
                  showDropDown={() => this.setState({showDropDown:true})}
                  onDismiss={() => this.setState({showDropDown:false})}
                  value={(this.state.filterType != null)?this.state.filterType: null}
                  setValue={(value) => this.setState({filterType:value})}
                  list={[

                    {label: "Zahlart", value:"payment"},
                    {label: "Tisch", value:"table"},
                    {label: "Monat", value:"month"},
                    {label: "Jahr", value:"year"},
                  ]}
                  activeColor="#9C28B1"
                  theme={{ colors: { primary: '#ffffff',underlineColor:'transparent',outlineColor:"#666666",}}}
              />
              {this.state.filterType != null &&
              <Pressable style={{marginTop:3, paddingVertical:8, paddingRight:20,}} onPress={() => {this.setState({filterType:null,filterValue:null});}} >
                <Text style={{fontSize:13, color: "#666666"}}>Reset</Text>
              </Pressable>
              }
            </View>

            {this.state.filterType != null &&
            <View style={{width:300,marginLeft:5}}>
              <DropDown
                  label={"Auswahl..."}
                  mode={"outlined"}
                  visible={this.state.showDropDown2}
                  showDropDown={() => this.setState({showDropDown2:true})}
                  onDismiss={() => this.setState({showDropDown2:false})}
                  value={(this.state.filterValue != null)?this.state.filterValue: null}
                  setValue={(value) => this.setState({filterValue:value})}
                  list={filterVal}
                  activeColor="#9C28B1"
                  theme={{ colors: { primary: '#ffffff',underlineColor:'transparent',outlineColor:"#666666",}}}
              />
            </View>
            }

          </View>
          <ScrollView >
            <View style={{flex:1, width: "100%", padding:30, alignItems: 'flex-start', justifyContent: 'flex-start'}}>
              {this.state.filterType==null &&
                this.state.invoices.map((data,index) => {
                  return(
                      <this.InvoiceObj arg={data} key={"invoice"+index}/>
                    )
                })
              }
              {(this.state.filterType!=null) &&
                this.state.invoices.filter(item => item[this.state.filterType] == this.state.filterValue).map((data,index) => {
                  return(
                      <this.InvoiceObj arg={data} key={"invoice"+index}/>
                    )
                })
              }
            </View>
          </ScrollView>
        </SafeAreaView>
      </Fragment>
    );
  }
}
const styles = EStyleSheet.create({
  containerTopNav: {
      flex: 1,
      flexDirection: "row",
      justifyContent: 'center',
      height: 50,
      minHeight: 50,
      overflow: "hidden",
      backgroundColor: "#ffffff",
      padding: 5,
      alignContent: "center",
      alignItems: "center",
  },
  backBtn:{
      Display: "flex",
      flexDirection: "row",
      flex: "auto",
      rowGap: 3,
      padding: 5,
      flexGrow: 0,
      alignItems: "center"
  },
  bigBox1:{
    flex: 1,
    maxWidth: 300,
    width: 300,
    height: 300,
    Display: "flex",
    justifyContent: "center",
    alignItems: "center",
    border: 1,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#87005660",
  },
  bigBox2:{
    flex: 1,
    maxWidth: 300,
    width: 300,
    height: 300,
    Display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#145B6260",
    borderRadius: 10,
    /*marginLeft: 50*/
  },
  
});
EStyleSheet.build();
export default ReportsInvoiceArchiv;
