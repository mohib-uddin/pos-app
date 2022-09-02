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
import moment from 'moment';
import 'moment/min/moment-with-locales';
import * as FileSystem from 'expo-file-system';
import { shareAsync } from 'expo-sharing';
import * as MailComposer from 'expo-mail-composer';
import { jsonToCSV } from 'react-native-csv'

class ReportsExportData extends Component {
  constructor(props) {
    super(props);
    this.state = {
      filter:null,
      invoices:[],
      filterYear: moment().format("YYYY"),
      filterMonth: moment().format("M")-1,
      showDropDown: false,
      showDropDown2: false,
      renderDataShare: false,
      renderDataMail: false,
    };
    this.navigation = props.navigation;
  }

  componentDidMount() {
    this.loadBase();
    moment.locale('de');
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

  lxShare = async (invoices) =>{
    this.setState({renderDataShare:true});
    let URI = FileSystem.cacheDirectory + "KostbarLX_"+this.state.filterYear+"_"+this.state.filterMonth+".txt";

    

    // let Context = "date\tinvoice_id\ttotal\tcurrency\tdebit\tcredit\ttype_id\r\n";
    // invoices.map((invoice) => {
    //     Context += (
    //       moment.unix(invoice.timestamp).format("DD.MM.YYYY")+"\t"+
    //       "B"+invoice.year+"/"+invoice.id+"\t"+
    //       this.gerPrice(invoice.value)+"\t"+
    //       "EUR\t"+
    //       "1360\t"+
    //       "8400\t"+
    //       "Einnahmen\n"
    //     );
    //   });

    const csvHeader = ["date", "invoice_id", "total", "currency","debit", "credit", "type_id"];
    const csvData = [];
    invoices.map((invoice) => {
      csvData.push([
        moment.unix(invoice.timestamp).format("DD.MM.YYYY"),
        "B"+invoice.year+"/"+invoice.id,
        this.gerPrice(invoice.value),
        "EUR",
        "1360",
        "8400",
        "Einnahmen"
      ]);
    });

    const csv = jsonToCSV({
      "fields": csvHeader,
      "data": csvData
    },{
      delimiter: "\t"
    })
   
    await FileSystem.writeAsStringAsync(URI, csv, { encoding: FileSystem.EncodingType.UTF8 });
    await shareAsync(URI, { UTI: '.txt', mimeType: 'text/plain' });
    this.setState({renderDataShare:false});
  }
  lxSend = async (invoices) =>{
    this.setState({renderDataShare:true});
    let URI = FileSystem.cacheDirectory + "KostbarLX_"+this.state.filterYear+"_"+this.state.filterMonth+".txt";
    const csvHeader = ["date", "invoice_id", "total", "currency","debit", "credit", "type_id"];
    const csvData = [];
    invoices.map((invoice) => {
      csvData.push([
        moment.unix(invoice.timestamp).format("DD.MM.YYYY"),
        "B"+invoice.year+"/"+invoice.id,
        this.gerPrice(invoice.value),
        "EUR",
        "1360",
        "8400",
        "Einnahmen"
      ]);
    });

    const csv = jsonToCSV({
      "fields": csvHeader,
      "data": csvData
    },{
      delimiter: "\t",
    })
    await FileSystem.writeAsStringAsync(URI, csv,{ encoding: FileSystem.EncodingType.UTF8 });
    await this.sendEmail(URI);
    this.setState({renderDataShare:false});
  }
  sendEmail = async(file) => {
    var options = {}
    if(file.length < 1){
      Alert.alert("Es wurde keine Datei gefunden, der versendet werden kann.");  
      return false;
    }else{
      options = {
        subject: `Export der Buchungsdaten für ${this.state.filterMonth}.${this.state.filterYear} `,
        recipients: ["info@kostbar-oschatz.de"],
        body: `Als Anlage findest du die Export-Datei für das Lexware.<br />Nach dem Import stehen alle Buchungen für den Zeitraum ${this.state.filterMonth}/${this.state.filterYear} zur Verfügung.`,
        attachments: [file],
        isHtml: true,
      }
      let promise = new Promise((resolve, reject) => {
        MailComposer.composeAsync(options)
          .then((result) => {
            resolve(result)
          })
          .catch((error) => {
            reject(error)
          })
        })
      promise.then(
        result => {Alert.alert("E-Mail wurde versandt.");},
        error => console.log(error)
      )
    }
  }

  render() {
    const filterValYear = [... new Set(this.state.invoices.map(data => data.year))].sort().map(data => Object({label:data.toString(),value:data}));
    const filterValMonth = [... new Set(this.state.invoices.filter(data => data.year==this.state.filterYear).map(data => data.month))].sort().map(data => Object({label:data.toString(),value:data}));

    const availableInvoicesForFilter = this.state.invoices.filter(invoice => (invoice.year == this.state.filterYear && invoice.month == this.state.filterMonth)).sort((a, b) => a.id > b.id ? 1 : -1);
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
              <Text style={{fontSize:18, color:"#9C28B1", fontWeight:"600"}}>Export Buchungsdaten</Text>
            </View>
          </View>
          <View  style={{paddingHorizontal:30,paddingVertical:10}}>
            <Text style={{fontSize:18, color:"#666666"}}>Um die Buchungsdaten in das Lexware zu übertragen, wähle den gewünschten Abrechnungsmonat.</Text>
            <Text style={{fontSize:18, color:"#666666"}}>Die erstellte Export-Datei kannst du direkt teilen oder per E-Mail versenden.</Text>
          </View>
          <View style={{paddingHorizontal:30,paddingVertical:10,flexDirection:"row"}}>
            <View style={{width:300,}}>
              <DropDown
                  label={"Jahr"}
                  mode={"outlined"}
                  visible={this.state.showDropDown}
                  showDropDown={() => this.setState({showDropDown:true})}
                  onDismiss={() => this.setState({showDropDown:false})}
                  value={Number(this.state.filterYear) }
                  setValue={(value) => this.setState({filterYear:value})}
                  list={filterValYear}
                  activeColor="#9C28B1"
                  theme={{ colors: { primary: '#ffffff',underlineColor:'transparent',outlineColor:"#666666",}}}
              />
            </View>
            {this.state.filterYear != null && this.state.filterYear !== undefined &&
            <View style={{width:300,marginLeft:5}}>
              <DropDown
                  label={"Monat"}
                  mode={"outlined"}
                  visible={this.state.showDropDown2}
                  showDropDown={() => this.setState({showDropDown2:true})}
                  onDismiss={() => this.setState({showDropDown2:false})}
                  value={Number(this.state.filterMonth)}
                  setValue={(value) => this.setState({filterMonth:value})}
                  list={filterValMonth}
                  activeColor="#9C28B1"
                  theme={{ colors: { primary: '#ffffff',underlineColor:'transparent',outlineColor:"#666666",}}}
              />
            </View>
            }
          </View>
          <View style={{flex:1,paddingHorizontal:30,paddingVertical:10,alignItems: 'center', justifyContent: 'flex-start',marginTop:50}}>
            <Text style={{fontSize:22, color: "#666666"}}>Es wurden <Text style={{fontWeight: "600", color: "#9C28B1"}}>{availableInvoicesForFilter.length}</Text> Buchungssätze gefunden.</Text>

            <View style={{flex:0, marginTop:30, flexDirection: "row", alignItems: "flex-end"}}>
              <Button icon={() => (<Icon name="ios-share-social-sharp" size={20} color="#ffffff" />)} mode="contained" style={{marginRight:10,borderRadius:25}} contentStyle={{justifyContent:"center", alignItems:"center"}} buttonColor="#0ea5e9" onPress={() => {this.lxShare(availableInvoicesForFilter)}} loading={this.state.renderDataShare}>
                <Text>Export-Datei teilen</Text>
              </Button>
              <Button icon={() => (<Icon name="ios-mail" size={20} color="#ffffff" />)} mode="contained" style={{marginRight:0,borderRadius:25}} contentStyle={{justifyContent:"center", alignItems:"center"}} buttonColor="#9c28b1" onPress={() => {this.lxSend(availableInvoicesForFilter)}}  loading={this.state.renderDataMail}>
                  <Text>Export-Datei per eMail versenden</Text>
                </Button>

            </View>
          </View>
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
export default ReportsExportData;
