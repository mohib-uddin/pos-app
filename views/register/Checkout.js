import React,{useState, Component, useEffect, Fragment} from 'react';
import { Pressable, Text, View, SafeAreaView, FlatList, Alert, TouchableWithoutFeedback, KeyboardAvoidingView,Platform, Keyboard, ScrollView} from 'react-native';
import moment from 'moment';
import {Surface, Button} from 'react-native-paper';
import { Input} from 'react-native-elements';
import Icon from 'react-native-vector-icons/Ionicons';
import MI from 'react-native-vector-icons/MaterialCommunityIcons';
import FA from 'react-native-vector-icons/FontAwesome5';
import FI from 'react-native-vector-icons/Foundation';
import QRCode from 'react-native-qrcode-svg';


const Checkout = (props) => {
  const parent = props.parent;
  const engPrice = (price) =>{
      return price = parseFloat(price.toString().replace(",",".")).toFixed(2);
  }
  const gerPrice = (price) =>{
      return price = parseFloat(price).toFixed(2).replace(".",",");
  }
  let items = parent.state.checkoutItems;
  if(items && items.length >0){
    items = [...items.reduce((r, o) => {
        const key = o.name;
        const item = r.get(key) || Object.assign({}, o, {
            qty: 0,
        });
        item.qty += o.qty;
        return r.set(key, item);
    }, new Map).values()];
  }
  const EmptyTable = () =>{
    return(
        <>
        <View style={[{flex:1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomColor: '#E3E3E3', borderBottomWidth: 0, marginBottom:3, paddingHorizontal: 10, backgroundColor: "#ffffff"}]} >
            <Text style={{fontSize: 13, color: "#999999"}}>keine Artikel gebucht</Text>
        </View>    
        </>    
    );
  }
  const FooterTable = () =>{
    return(
        <>
        <View style={[{flex:1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomColor: '#E3E3E3', borderWidth: 0, paddingTop: 10, padding:10, backgroundColor: "#9C28B1", borderRadius:10,marginTop:20}]} >
            <Text style={{fontSize: 16, color: "#ffffff", fontWeight: "600"}}>Gesamtsumme:</Text>
            <Text style={{fontSize: 16, color: "#ffffff", fontWeight: "600"}}>{gerPrice(parent.state.checkoutPrice)} Euro</Text>
        </View>    
        </>    
    );
  }
  const [view, setView] = useState(parent.state.checkoutView);
  const [cashPaymentValue, setCashPaymentValue] = useState(0);
  const [cashPaymentTip, setCashPaymentTip] = useState(0);

  const resetValues = () =>{
    setCashPaymentValue(0);
    setCashPaymentTip(0);
  }
  useEffect(() => {
    if(view != null && parent.state.disableCheckoutItems == false){
      parent.setState({disableCheckoutItems:true})
      parent.setState({checkoutView:view})
    }else if(view == null && parent.state.disableCheckoutItems == true){
      parent.setState({disableCheckoutItems:false})
    }
  }, [view])

  let disablePayment = (parent.state.checkoutPrice<1)?true:false;
  return (
    <>

    <View style={{padding:30, flex:1, alignItems: 'center', justifyContent: 'flex-start', width: "100%", }}>
      <View style={{paddingBottom:30}}>
        <Text style={{fontSize:24, color: "#9C28B1"}}>Kasse</Text>
      </View>
      
      {(view==null || view=="main") && 
        <Fragment>
          <Surface style={{padding:0, width:600, height:"auto", backgroundColor: "#ffffff", borderRadius:10}} elevation={4}>
            <View style={{borderBottomWidth: 0.4, borderBottomColor: "#cccccc",padding:10}}>
              <Text style={{fontSize:16,fontWeight:"300", color: "#666666"}}>zu zahlende Artikel</Text>
            </View>
            <View style={{padding:10}}>
              <FlatList
                  style={{flexGrow:0,marginBottom: 25}}
                  data={items}
                  keyExtractor={(item, index) => index.toString()}
                  renderItem={(item, index) => {
                      return (
                          <>
                          <View style={[{flex:1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomColor: '#E3E3E3', borderBottomWidth: 0, marginBottom:3, padding: 0, paddingHorizontal:5, backgroundColor: "#ffffff"}]} >
                              <View style={{flex:1, width:"auto", minWidth:400, paddingRight:10, flexDirection: "row"}}>
                                  <View style={{width:20}}>
                                    <Text style={[{fontSize: 13, fontWeight: "600", color: "#666666", marginBottom: 3, flexShrink: 1}]}>{item.item.qty}x</Text>
                                  </View>
                                  <Text style={[{fontSize: 13, fontWeight: "600", color: "#666666", marginBottom: 3, flexShrink: 1}]}>{item.item.name}</Text>
                              </View>
                              <View style={{flex:1, minWidth: 70, width:70, maxWidth:70, justifyContent: "flex-end", paddingHorizontal: 5,}}>
                                  <Text style={{fontSize: 12, color: "rgba(162, 28, 175,1)", textAlign: "right", fontWeight: "400", paddingRight: 3}}>{gerPrice(item.item.qty*item.item.price)} €</Text>
                              </View>
                            </View>  
                          </>
                      );
                  }}
                  ListEmptyComponent={<EmptyTable />}
                  ListFooterComponent={<FooterTable />}
              />  
            </View>
          </Surface>
          <View style={{width:600, marginTop:10, flex:0, flexDirection: "row", justifyContent: "flex-end"}}>
            <Button icon={() => (<FI name="paypal" size={40} color="#ffffff" />)} mode="contained" style={{marginRight:10,borderRadius:25}} contentStyle={{justifyContent:"center", alignItems:"center"}} buttonColor="#138BD6" onPress={() => setView("paypal")} disabled={disablePayment} >
              <Text>PayPal</Text>
            </Button>
            <Button icon={() => (<MI name="cash-check" size={40} color="#ffffff" />)} mode="contained" buttonColor="#9C28B1" onPress={() => setView("cash")} disabled={disablePayment}>
              <Text>CashPay</Text>
            </Button>
          </View>
        </Fragment>
      } 
      {view=="paypal" && 
        <Fragment>
          <Surface style={{padding:0, width:600, height:"auto", backgroundColor: "#ffffff", borderRadius:10}} elevation={4}>
            <View style={{borderBottomWidth: 0.4, borderBottomColor: "#cccccc",padding:10}}>
              <Text style={{fontSize:16,fontWeight:"300", color: "#666666"}}>zu zahlender Betrag</Text>
            </View>
            <View style={{padding:10, alignItems: "center"}}>
              <Text style={{fontSize:30, color: "#9C28B1"}}>{gerPrice(parent.state.checkoutPrice)} €</Text>
              <Text style={{fontSize:14, color: "#666666"}}>enthält 19% MWSt. in Höhe von {gerPrice(parent.state.checkoutPrice-(parent.state.checkoutPrice/1.19))}€</Text>
            </View>
            <View style={{flex:0, justifyContent: 'center', alignItems: 'center', padding: 30}}>
                                                              {/* http://paypal.me/kostbarOschatz/200EUR */}
              <QRCode value={"https://paypal.me/kostbarOschatz/"+gerPrice(parent.state.checkoutPrice)+"EUR"} size={300}/>

            </View>
          </Surface>
          <View style={{width:600, marginTop:10, flex:0, flexDirection: "row", justifyContent: "flex-end"}}>
            <Button icon={() => (<FI name="paypal" size={40} color="#ffffff" />)} mode="contained" style={{marginRight:10,borderRadius:25}} contentStyle={{justifyContent:"center", alignItems:"center"}} buttonColor="#EC3D9D" onPress={() => setView(null)} >
              <Text>Zahlung abbrechen</Text>
            </Button>
            <Button icon={() => (<FI name="paypal" size={40} color="#ffffff" />)} mode="contained" style={{marginRight:10,borderRadius:25}} contentStyle={{justifyContent:"center", alignItems:"center"}} buttonColor="#6BCA23" onPress={() => parent.getPayment()} >
              <Text>Zahlung erhalten</Text>
            </Button>
          </View>
        </Fragment> 
      } 
      {view=="cash" && 
        <Fragment>
            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
              <Surface style={{padding:0, width:600, height:"auto", backgroundColor: "#ffffff", borderRadius:10}} elevation={4}>
                <View style={{borderBottomWidth: 0.4, borderBottomColor: "#cccccc",padding:10}}>
                  <Text style={{fontSize:16,fontWeight:"300", color: "#666666"}}>zu zahlender Betrag</Text>
                </View>
                <View style={{padding:10, alignItems: "center"}}>
                  <Text style={{fontSize:30, color: "#9C28B1"}}>{gerPrice(parent.state.checkoutPrice)} €</Text>
                  <Text style={{fontSize:14, color: "#666666"}}>enthält 19% MWSt. in Höhe von {gerPrice(parent.state.checkoutPrice-(parent.state.checkoutPrice/1.19))}€</Text>
                </View>
                <View style={{flex:1, justifyContent: 'center', alignItems: 'center', padding: 30, flexDirection: "row", marginTop:20}}>
                  <Input
                    label="Einzahlung"
                    onChangeText={value => setCashPaymentValue(global.NumberKeyboard(value))}
                    containerStyle={{backgroundColor: "#ffffff", height: 50, width: 200, borderWidth:0.6, borderColor: "#9C28B1", borderRadius:8,textDecorationLine:"none", marginRight: 20}}
                    labelStyle={{color: "#9C28B1", fontSize:14, marginTop:-10, backgroundColor: "#ffffff", paddingLeft:8, width:90, fontWeight: "500", textDecorationLine:"none", borderWidth:0}}
                    inputContainerStyle={{marginTop: 2,textDecorationLine:"none", borderWidth:0,borderBottomWidth:0}}
                    inputStyle={{borderWidth:0,borderBottomWidth:0,textDecorationLine:"none", textAlign: "center", fontSize:26, color: "#666666",}}
                    autoFocus
                    keyboardType="decimal-pad"
                    defaultValue={(cashPaymentValue)? cashPaymentValue:"0,00"}
                    selectTextOnFocus
                    onSubmitEditing={() => {}} 
                  />
                  <Input
                    label="Zielbetrag (Trinkgeld)"
                    onChangeText={value => setCashPaymentTip(global.NumberKeyboard(value))}
                    containerStyle={{backgroundColor: "#ffffff", height: 50, width: 200, borderWidth:0.6, borderColor: "#9C28B1", borderRadius:8,textDecorationLine:"none",}}
                    labelStyle={{color: "#9C28B1", fontSize:14, marginTop:-10, backgroundColor: "#ffffff", paddingLeft:8, width:170, fontWeight: "500", textDecorationLine:"none", borderWidth:0}}
                    inputContainerStyle={{marginTop: 2,textDecorationLine:"none", borderWidth:0,borderBottomWidth:0}}
                    inputStyle={{borderWidth:0,borderBottomWidth:0,textDecorationLine:"none", textAlign: "center", fontSize:26, color: "#666666",}}
                    keyboardType="decimal-pad"
                    defaultValue={(cashPaymentTip)? cashPaymentTip:"0,00"}
                    selectTextOnFocus
                    onSubmitEditing={() => {}} 
                  />
                </View>

                <View style={{marginTop:20,justifyContent: 'center', alignItems: 'center', marginBottom:30}}>
                  <Text style={{fontSize:28, color: "#6BCA23"}}>Rückgeld {
                    (engPrice(cashPaymentTip)<0.01)?gerPrice(engPrice(cashPaymentValue)-parent.state.checkoutPrice):gerPrice(engPrice(cashPaymentValue)-engPrice(cashPaymentTip))
                  
                  } €</Text>
                </View>
                  
                
              </Surface>
            </KeyboardAvoidingView>
            
          <View style={{width:600, marginTop:20, flex:0, flexDirection: "row", justifyContent: "flex-end"}}>
            <Button icon={() => (<MI name="cash-check" size={40} color="#ffffff" />)} mode="contained" style={{marginRight:10,borderRadius:25}} contentStyle={{justifyContent:"center", alignItems:"center"}} buttonColor="#EC3D9D" onPress={() => {setView(null);resetValues()}} >
              <Text>Zahlung abbrechen</Text>
            </Button>
            <Button icon={() => (<MI name="cash-check" size={40} color="#ffffff" />)} mode="contained" style={{marginRight:10,borderRadius:25}} contentStyle={{justifyContent:"center", alignItems:"center"}} buttonColor="#6BCA23" onPress={() => parent.getPayment()} >
              <Text>Zahlung erhalten</Text>
            </Button>
          </View>
        </Fragment> 
      } 
      
    </View>
    </>
  )

  
}

export default Checkout