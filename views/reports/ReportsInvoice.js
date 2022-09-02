import React,{useState, Component, useEffect, Fragment} from 'react';
import { Pressable, Text, View, SafeAreaView, FlatList, Alert, TouchableWithoutFeedback, KeyboardAvoidingView,Platform, ScrollView} from 'react-native';
import Modal from "react-native-modal";
import { Searchbar, Dialog, Portal, Button, RadioButton, TextInput, ActivityIndicator, Snackbar, DataTable } from 'react-native-paper';
import DropDown from "react-native-paper-dropdown";
import ModalDropdown from 'react-native-modal-dropdown';
import Icon from 'react-native-vector-icons/Ionicons';
import EStyleSheet from 'react-native-extended-stylesheet';
import Animated, {AnimatedLayout,SlideInRight,SlideInLeft, Layout} from 'react-native-reanimated';
import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';
import { Asset } from 'expo-asset';
import { manipulateAsync } from 'expo-image-manipulator';
import * as MailComposer from 'expo-mail-composer';

class ReportsInvoice extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeInvoice: null,
      showPrintInvoice: false,
      invoiceNameError: false,
      invoiceMailError: false,
      renderPDF: false,
      tax: null,
    };
    this.navigation = props.navigation;
    this.route = props.route;
    this.invoice = this.route.params.invoice;
  }
  gerPrice = (price) =>{
    return parseFloat(price*1).toFixed(2).replace(".",",");
  }
  validateName = (name) =>{
    let filter = /^([a-zA-Z\-\säöüÄÖÜß])+$/;
    if (!filter.test(name)) {
        this.setState({invoiceNameError:true})
    }else{
        this.setState({invoiceNameError:false})
    }
    this.setState({activeInvoice:{...this.state.activeInvoice,name:name}})
  }
  validateEmail = (email) =>{
      let filter = /^([a-zA-Z0-9_\.\-])+\@(([a-zA-Z0-9\-])+\.)+([a-zA-Z0-9]{2,4})+$/;
      if (!filter.test(email)) {
          this.setState({invoiceMailError:true})
      }else{
          this.setState({invoiceMailError:false})
      }
      this.setState({activeInvoice:{...this.state.activeInvoice,email:email}})
  }
  sendInvoice = async () =>{
      const invoice = this.state.activeInvoice;
      global.db.transaction((tx) => {
          tx.executeSql(`UPDATE invoices SET name="${invoice.name}", email="${invoice.email}" WHERE id=${invoice.id}`, 
          [],
              (tx, results) => {
          
              },
              (tx, error) => {
                  console.log(error);
              }
          );
      }); 
      const asset = Asset.fromModule(require('../../assets/logo.png'));
      const image = await manipulateAsync(
          asset.localUri ?? asset.uri,
          [],
          { base64: true }
      );
      const items = this.state.activeInvoice.items.map((item) => {
          return (
              `<tr class="item">
                  <td width="50" align="left">${item.qty}&times;</td>
                  <td align="left">${item.name}</td>
                  <td width="50" align="right">${this.gerPrice(item.price)} €</td>
                  <td width="50" align="right">${this.gerPrice(item.qty*item.price)} €</td>
              </tr>`
          )
      }).join('');
      const htmlContext = `
      <!DOCTYPE html>
          <html>
              <head>
                  <meta charset="utf-8" />
                  <title>Bewirtungsbeleg - Kostbar Oschatz</title>

                  <style>
                      .invoice-box {
                          max-width: 800px;
                          margin: auto;
                          padding: 10px;
                          font-size: 12px;
                          line-height: 18px;
                          font-family: 'Helvetica Neue', 'Helvetica', Helvetica, Arial, sans-serif;
                          color: #555;
                      }

                      .invoice-box table {
                          width: 100%;
                          line-height: inherit;
                          text-align: left;
                      }

                      .invoice-box table td {
                          padding: 5px;
                          vertical-align: top;
                      }

                      /*.invoice-box table tr td:nth-child(2) {
                          text-align: right;
                      }*/

                      .invoice-box table tr.top table td {
                          padding-bottom: 20px;
                      }

                      .invoice-box table tr.top table td.title {
                          font-size: 45px;
                          line-height: 45px;
                          color: #333;
                      }

                      .invoice-box table tr.information table td {
                          padding-bottom: 40px;
                      }

                      .invoice-box table tr.heading td {
                          background: #eee;
                          border-bottom: 1px solid #ddd;
                          font-weight: bold;
                      }

                      .invoice-box table tr.details td {
                          padding-bottom: 20px;
                      }

                      .invoice-box table tr.item td {
                          border-bottom: 1px solid #eee;
                      }

                      .invoice-box table tr.item.last td {
                          border-bottom: none;
                      }

                      .invoice-box table tr.total td:nth-child(2) {
                          border-top: 2px solid #eee;
                          font-weight: bold;
                          margin-top: 8px;
                      }

                      @media only screen and (max-width: 600px) {
                          .invoice-box table tr.top table td {
                              width: 100%;
                              display: block;
                              text-align: center;
                          }

                          .invoice-box table tr.information table td {
                              width: 100%;
                              display: block;
                              text-align: center;
                          }
                      }

                      /** RTL **/
                      .invoice-box.rtl {
                          direction: rtl;
                          font-family: Tahoma, 'Helvetica Neue', 'Helvetica', Helvetica, Arial, sans-serif;
                      }

                      .invoice-box.rtl table {
                          text-align: right;
                      }

                      .invoice-box.rtl table tr td:nth-child(2) {
                          text-align: left;
                      }
                  </style>
              </head>

              <body>
                  <div class="invoice-box">
                      <table cellpadding="0" cellspacing="0" width="800">
                          <tr class="top">
                              <td colspan="2">
                                  <table>
                                      <tr>
                                          <td class="title">
                                              <img src="data:image/jpeg;base64,${image.base64}" style="width: 100%; max-width: 150px" />
                                          </td>
                                          <td align="right">
                                            
                                              <strong>KostBar</strong><br />
                                              Inh. Katja Winkler<br />
                                              Altmarkt 13<br />
                                              04758 Oschatz<br />
                                              USt-IdNr.: DE 319 861 598<br />
                                              <br />
                                              <br />
                                              <br />
                                              Bewirtungsbeleg #: B${this.state.activeInvoice.year}/${this.state.activeInvoice.id}<br />
                                              Vom: ${this.state.activeInvoice.date}<br />
                                              Bediener: ${this.state.activeInvoice.served}<br />
                                              Zahlart: ${this.state.activeInvoice.payment.toUpperCase()}<br />
                                          </td>
                                      </tr>
                                  </table>
                              </td>
                          </tr>

                          <tr class="information">
                              <td colspan="2">
                                  <table>
                                      <tr>
                                          <td>
                                              <small>Ausgestellt für</small><br />
                                              ${this.state.activeInvoice.name}<br />
                                              ${(this.state.activeInvoice.email != null)?this.state.activeInvoice.email:""}
                                          </td>

                                          <td>
                                            
                                          </td>
                                      </tr>
                                  </table>
                              </td>
                          </tr>

                          <tr class="heading">
                              <td colspan="2">Bewirtungsbeleg B${this.state.activeInvoice.year}/${this.state.activeInvoice.id}</td>
                          </tr>

                          <tr class="details">
                              <td colspan="2">Tisch ${this.state.activeInvoice.table}</td>
                          </tr>

                          <tr>
                              <td colspan="2" style="padding-left:0, padding-right:0">
                                  <table width="100%">
                                      <tr class="heading">
                                          <td width="50" align="left">Menge</td>
                                          <td align="left">Beschreibung</td>
                                          <td width="50" align="right">Preis</td>
                                          <td width="50" align="right">Gesamt</td>
                                      </tr>
                                      ${items}
                                  </table>
                              </td>
                          </tr>

                          <tr>
                              <td colspan="2">
                                  <table width="100%" cellpadding="0" cellspacing="0">
                                      <tr class="heading">
                                          <td width="" align="left">USt.-Satz</td>
                                          <td align="150">Netto</td>
                                          <td width="150" align="right">USt</td>
                                          <td width="150" align="right">Brutto</td>
                                      </tr>
                                      <tr class="">
                                          <td width="" align="left">${this.state.tax}%</td>
                                          <td align="150" align="right">${this.gerPrice(this.state.activeInvoice.value-this.state.activeInvoice.tax)}€</td>
                                          <td width="150" align="right">${this.gerPrice(this.state.activeInvoice.tax)}€</td>
                                          <td width="150" align="right">${this.gerPrice(this.state.activeInvoice.value)}€</td>
                                      </tr>
                                      <tr class="heading total">
                                          <td width="" align="left" colspan="3">Gesamt</td>
                                          <td width="150" align="right">${this.gerPrice(this.state.activeInvoice.value)}€</td>
                                      </tr>
                                  </table>
                              </td>
                          </tr>

                          <tr class="details">
                              <td colspan="2"><small><em>Der Gesamtbetrag i.H.v. ${this.gerPrice(this.state.activeInvoice.value)}€ wurde am ${this.state.activeInvoice.date} via ${this.state.activeInvoice.payment.toUpperCase()} erhalten.</em></small></td>
                          </tr>
                      </table>
                  </div>
              </body>
          </html>
      `;
      
      (async () =>{
          this.setState({renderPDF:true})
          const { uri } = await printToFileAsync({
              html:htmlContext,
              base64: false,
              height: 842.4,
              width: 597.6,
              margins: {
                  left: 50,
                  top: 20,
                  right: 20,
                  bottom: 20
                }
          });
          this.setState({renderPDF:false});
          if(invoice.email != null && invoice.email.length > 4){
              await sendEmail(uri);
          }else{
              await shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
              this.setState({showPrintInvoice: false});
          }
      })();

      const sendEmail = async(file) => {
          var options = {}
          if(file.length < 1){
            Alert.alert("Es wurde kein Beleg gefunden, der versendet werden kann.");  
            return false;
          }else{
            options = {
              subject: "Bewirtungsbeleg für Ihren Besuch in der KostBar Oschatz",
              recipients: [this.state.activeInvoice.email],
              bccRecipients:["m.schroeter@mt-oschatz.de"],
              body: "Vielen Dank für Ihren Besuch in unserer KostBar.<br />Anbei übersenden wir Ihnen den gewünschten Bewirtungsbeleg.<br/><br/>Wir hoffen, Sie haben die Zeit bei uns sehr genossen und besuchen uns gern wieder.<br/><br/>Liebste Grüße,<br/>das KostBar-Team",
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
            result => {Alert.alert("E-Mail wurde versandt."); this.setState({showPrintInvoice: false});},
            error => console.log(error)
          )
        }
      }
  }
  shareInvoice = async () =>{
    const invoice = this.state.activeInvoice;
    const asset = Asset.fromModule(require('../../assets/logo.png'));
    const image = await manipulateAsync(
        asset.localUri ?? asset.uri,
        [],
        { base64: true }
    );
    const items = this.state.activeInvoice.items.map((item) => {
        return (
            `<tr class="item">
                <td width="50" align="left">${item.qty}&times;</td>
                <td align="left">${item.name}</td>
                <td width="50" align="right">${this.gerPrice(item.price)} €</td>
                <td width="50" align="right">${this.gerPrice(item.qty*item.price)} €</td>
            </tr>`
        )
    }).join('');
    const htmlContext = `
    <!DOCTYPE html>
        <html>
            <head>
                <meta charset="utf-8" />
                <title>Bewirtungsbeleg - Kostbar Oschatz</title>

                <style>
                    .invoice-box {
                        max-width: 800px;
                        margin: auto;
                        padding: 10px;
                        font-size: 12px;
                        line-height: 18px;
                        font-family: 'Helvetica Neue', 'Helvetica', Helvetica, Arial, sans-serif;
                        color: #555;
                    }

                    .invoice-box table {
                        width: 100%;
                        line-height: inherit;
                        text-align: left;
                    }

                    .invoice-box table td {
                        padding: 5px;
                        vertical-align: top;
                    }

                    /*.invoice-box table tr td:nth-child(2) {
                        text-align: right;
                    }*/

                    .invoice-box table tr.top table td {
                        padding-bottom: 20px;
                    }

                    .invoice-box table tr.top table td.title {
                        font-size: 45px;
                        line-height: 45px;
                        color: #333;
                    }

                    .invoice-box table tr.information table td {
                        padding-bottom: 40px;
                    }

                    .invoice-box table tr.heading td {
                        background: #eee;
                        border-bottom: 1px solid #ddd;
                        font-weight: bold;
                    }

                    .invoice-box table tr.details td {
                        padding-bottom: 20px;
                    }

                    .invoice-box table tr.item td {
                        border-bottom: 1px solid #eee;
                    }

                    .invoice-box table tr.item.last td {
                        border-bottom: none;
                    }

                    .invoice-box table tr.total td:nth-child(2) {
                        border-top: 2px solid #eee;
                        font-weight: bold;
                        margin-top: 8px;
                    }

                    @media only screen and (max-width: 600px) {
                        .invoice-box table tr.top table td {
                            width: 100%;
                            display: block;
                            text-align: center;
                        }

                        .invoice-box table tr.information table td {
                            width: 100%;
                            display: block;
                            text-align: center;
                        }
                    }

                    /** RTL **/
                    .invoice-box.rtl {
                        direction: rtl;
                        font-family: Tahoma, 'Helvetica Neue', 'Helvetica', Helvetica, Arial, sans-serif;
                    }

                    .invoice-box.rtl table {
                        text-align: right;
                    }

                    .invoice-box.rtl table tr td:nth-child(2) {
                        text-align: left;
                    }
                </style>
            </head>

            <body>
                <div class="invoice-box">
                    <table cellpadding="0" cellspacing="0" width="800">
                        <tr class="top">
                            <td colspan="2">
                                <table>
                                    <tr>
                                        <td class="title">
                                            <img src="data:image/jpeg;base64,${image.base64}" style="width: 100%; max-width: 150px" />
                                        </td>
                                        <td align="right">
                                          
                                            <strong>KostBar</strong><br />
                                            Inh. Katja Winkler<br />
                                            Altmarkt 13<br />
                                            04758 Oschatz<br />
                                            USt-IdNr.: DE 319 861 598<br />
                                            <br />
                                            <br />
                                            <br />
                                            Bewirtungsbeleg #: B${this.state.activeInvoice.year}/${this.state.activeInvoice.id}<br />
                                            Vom: ${this.state.activeInvoice.date}<br />
                                            Bediener: ${this.state.activeInvoice.served}<br />
                                            Zahlart: ${this.state.activeInvoice.payment.toUpperCase()}<br />
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>

                        <tr class="information">
                            <td colspan="2">
                                <table>
                                    <tr>
                                        <td>
                                            <small>Ausgestellt für</small><br />
                                            ${(this.state.activeInvoice.name != null)?this.state.activeInvoice.name:""}<br />
                                            ${(this.state.activeInvoice.email != null)?this.state.activeInvoice.email:""}
                                        </td>

                                        <td>
                                          
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>

                        <tr class="heading">
                            <td colspan="2">Bewirtungsbeleg B${this.state.activeInvoice.year}/${this.state.activeInvoice.id}</td>
                        </tr>

                        <tr class="details">
                            <td colspan="2">Tisch ${this.state.activeInvoice.table}</td>
                        </tr>

                        <tr>
                            <td colspan="2" style="padding-left:0, padding-right:0">
                                <table width="100%">
                                    <tr class="heading">
                                        <td width="50" align="left">Menge</td>
                                        <td align="left">Beschreibung</td>
                                        <td width="50" align="right">Preis</td>
                                        <td width="50" align="right">Gesamt</td>
                                    </tr>
                                    ${items}
                                </table>
                            </td>
                        </tr>

                        <tr>
                            <td colspan="2">
                                <table width="100%" cellpadding="0" cellspacing="0">
                                    <tr class="heading">
                                        <td width="" align="left">USt.-Satz</td>
                                        <td align="150">Netto</td>
                                        <td width="150" align="right">USt</td>
                                        <td width="150" align="right">Brutto</td>
                                    </tr>
                                    <tr class="">
                                        <td width="" align="left">${this.state.tax}%</td>
                                        <td align="150" align="right">${this.gerPrice(this.state.activeInvoice.value-this.state.activeInvoice.tax)}€</td>
                                        <td width="150" align="right">${this.gerPrice(this.state.activeInvoice.tax)}€</td>
                                        <td width="150" align="right">${this.gerPrice(this.state.activeInvoice.value)}€</td>
                                    </tr>
                                    <tr class="heading total">
                                        <td width="" align="left" colspan="3">Gesamt</td>
                                        <td width="150" align="right">${this.gerPrice(this.state.activeInvoice.value)}€</td>
                                    </tr>
                                </table>
                            </td>
                        </tr>

                        <tr class="details">
                            <td colspan="2"><small><em>Der Gesamtbetrag i.H.v. ${this.gerPrice(this.state.activeInvoice.value)}€ wurde am ${this.state.activeInvoice.date} via ${this.state.activeInvoice.payment.toUpperCase()} erhalten.</em></small></td>
                        </tr>
                    </table>
                </div>
            </body>
        </html>
    `;
    
    (async () =>{
        this.setState({renderPDF:true})
        const { uri } = await printToFileAsync({
            html:htmlContext,
            base64: false,
            height: 842.4,
            width: 597.6,
            margins: {
                left: 50,
                top: 20,
                right: 20,
                bottom: 20
              }
        });
        this.setState({renderPDF:false});
            await shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
            this.setState({showPrintInvoice: false});
    })();
  }
  componentDidMount() {
    this.setState({activeInvoice:this.invoice, tax: Math.round((this.invoice.tax*100)/(this.invoice.value-this.invoice.tax))});
  }
  render() { 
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
              <Text style={{fontSize:18, color:"#9C28B1", fontWeight:"600"}}>Rechnung B{this.invoice.year}/{this.invoice.id} </Text>
            </View>
          </View>
          <View style={{paddingHorizontal:30,paddingVertical:10,}}>
            <View style={{flexDirection: "row", justifyContent: "space-between", alignItems: "center"}}>
              <View style={{maxWidth: "50%"}}>
                <Text style={{fontSize:16, color:"#333333"}}>Beleg <Text style={{fontWeight: "600", color:"#9c28b1"}}>B{this.invoice.year}/{this.invoice.id}</Text>  für <Text style={{fontWeight: "600"}}>Tisch {this.invoice.table}</Text> vom <Text style={{fontWeight: "600"}}>{this.invoice.date}</Text> </Text>
              </View>
              <View style={{flexDirection: "row", justifyContent: "flex-end"}}>
                <Button icon={() => (<Icon name="ios-share-social-sharp" size={20} color="#ffffff" />)} mode="contained" style={{marginRight:10,borderRadius:25}} contentStyle={{justifyContent:"center", alignItems:"center"}} buttonColor="#0ea5e9" onPress={() => {this.shareInvoice()}} loading={this.state.renderPDF}>
                  <Text>Beleg teilen</Text>
                </Button>
                <Button icon={() => (<Icon name="ios-mail" size={20} color="#ffffff" />)} mode="contained" style={{marginRight:0,borderRadius:25}} contentStyle={{justifyContent:"center", alignItems:"center"}} buttonColor="#9c28b1" onPress={() => {this.setState({showPrintInvoice: true})}}  loading={this.state.renderPDF}>
                  <Text>eMail versenden</Text>
                </Button>
              </View>
            </View>
            <ScrollView>
              <View style={{marginTop:30, paddingVertical:10, paddingHorizontal: 10, backgroundColor: "#f5f5f4"}}>
                <Text>Bedienung: {this.invoice.served}</Text>
              </View>
              <View style={{marginTop:20}}>
                <DataTable>
                  <DataTable.Header style={{backgroundColor: "#f5f5f4"}}>
                    <DataTable.Title  textStyle={{fontSize:16, fontWeight:"600"}} style={{maxWidth:100}}>Menge</DataTable.Title>
                    <DataTable.Title textStyle={{fontSize:16, fontWeight:"600"}} >Beschreibung</DataTable.Title>
                    <DataTable.Title textStyle={{fontSize:16, fontWeight:"600"}} style={{maxWidth:150}} numeric>Preis</DataTable.Title>
                    <DataTable.Title textStyle={{fontSize:16, fontWeight:"600"}} style={{maxWidth:150}} numeric>Gesamt</DataTable.Title>
                  </DataTable.Header>
                  {
                    this.invoice.items.map((item,index) =>{
                      return (
                        <DataTable.Row key={"invoice_"+index}>
                          <DataTable.Cell style={{maxWidth:100}}>{item.qty} &times;</DataTable.Cell>
                          <DataTable.Cell >{item.name}</DataTable.Cell>
                          <DataTable.Cell style={{maxWidth:150}} numeric>{this.gerPrice(item.price)} €</DataTable.Cell>
                          <DataTable.Cell style={{maxWidth:150}} numeric>{this.gerPrice(item.price*item.qty)} €</DataTable.Cell>
                        </DataTable.Row>
                        )
                    })
                  }  
                </DataTable>
                <DataTable>
                  <DataTable.Header style={{backgroundColor: "#f5f5f4"}}>
                    <DataTable.Title  textStyle={{fontSize:16, fontWeight:"600"}} style={{maxWidth:"25%"}}>USt.-Satz</DataTable.Title>
                    <DataTable.Title textStyle={{fontSize:16, fontWeight:"600"}} style={{maxWidth:"25%"}} numeric>Netto</DataTable.Title>
                    <DataTable.Title textStyle={{fontSize:16, fontWeight:"600"}} style={{maxWidth:"25%"}} numeric>USt</DataTable.Title>
                    <DataTable.Title textStyle={{fontSize:16, fontWeight:"600"}} style={{maxWidth:"25%"}} numeric>Brutto</DataTable.Title>
                  </DataTable.Header>
                  <DataTable.Row>
                    <DataTable.Cell style={{maxWidth:"25%"}}>{this.state.tax}%</DataTable.Cell>
                    <DataTable.Cell style={{maxWidth:"25%"}} numeric>{this.gerPrice((this.invoice.value-this.invoice.tax))} €</DataTable.Cell>
                    <DataTable.Cell style={{maxWidth:"25%"}} numeric>{this.gerPrice(this.invoice.tax)} €</DataTable.Cell>
                    <DataTable.Cell style={{maxWidth:"25%"}} numeric>{this.gerPrice(this.invoice.value)} €</DataTable.Cell>
                  </DataTable.Row>
                </DataTable>
                <DataTable>
                  <DataTable.Header style={{backgroundColor: "#f5f5f4"}}>
                    <DataTable.Title  textStyle={{fontSize:16, fontWeight:"600"}} style={{maxWidth:"75%"}}>Gesamt</DataTable.Title>
                    <DataTable.Title textStyle={{fontSize:16, fontWeight:"600"}} style={{maxWidth:"25%"}} numeric>{this.gerPrice(this.invoice.value)} €</DataTable.Title>
                  </DataTable.Header>
                </DataTable>
                <View style={{marginTop:20}}>
                  <Text style={{fontStyle:"italic"}}>Der Gesamtbetrag i.H.v. {this.gerPrice(this.invoice.value)} € wurde am {this.invoice.date} via {this.invoice.payment.toUpperCase()} erhalten.</Text>
                </View>


              </View>
            </ScrollView>

          </View>
        </SafeAreaView>
        <InvoiceModal parent={this} />
      </Fragment>
    );
  }
}
const InvoiceModal = (props) =>{
  const parent = props.parent;
  return (
    <Fragment>
            <Modal 
            isVisible={parent.state.showPrintInvoice}
            avoidKeyboard={true}
            onBackdropPress={() => props.parent.setState({showPrintInvoice: false})}
            style={{backgroundColor: "transparent", justifyContent: "center", alignItems: "center"}} 
            >   
                <View style={{width:550, backgroundColor: "#ffffff", padding:20, borderRadius:20}}>
                    <Text style={{fontSize:18, color: "#9C28B1", textAlign: "center", fontWeight: "600"}}>Bewirtungsbeleg über {parent.gerPrice(parent.invoice.value)} €</Text>
                    <View style={{width:400, marginVertical:30, marginHorizontal:60,justifyContent: 'center',}}>
                        <View style={{marginBottom: 10}}>
                            <TextInput 
                            mode={"outlined"} 
                            label={"Name des Bewirteten"} 
                            outlineColor={"#9C28B1"}
                            activeOutlineColor={"#9C28B1"}
                            keyboardType={"default"}
                            onChangeText={value => parent.validateName(value)}
                            error={parent.state.invoiceNameError}
                            autoFocus={true}
                            />
                        </View>
                        <View>
                            <TextInput 
                            mode={"outlined"} 
                            label={"E-Mail des Bewirteten"} 
                            outlineColor={"#9C28B1"}
                            activeOutlineColor={"#9C28B1"}
                            keyboardType={"email-address"}
                            onChangeText={value => parent.validateEmail(value)}
                            error={parent.state.invoiceMailError}
                            autoCapitalize = 'none'
                            />
                        </View>
                    </View>
                    {!(parent.state.renderPDF) ?
                    <View style={{alignItems: "flex-end"}}>
                        <Button 
                            onPress={() => parent.sendInvoice()}
                            mode={"contained"}
                            buttonColor="#9C28B1"
                            style={{width: 140, marginRight: 60}}
                            disabled={(parent.state.invoiceMailError || parent.state.invoiceNameError)?true:false}
                        >
                            Absenden
                        </Button>
                    </View>
                    :
                    <View style={{alignItems: "center"}}>
                        <ActivityIndicator animating={true} color={"#9C28B1"} style={{marginBottome:10}} size={"large"} />
                        <Text style={{textAlign:"center", fontSize: 16, color: "#9C28B1"}}>Beleg wird erstellt...</Text>
                    </View>
                    }
                </View>
            </Modal>
        
    </Fragment>    
  )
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
export default ReportsInvoice;
