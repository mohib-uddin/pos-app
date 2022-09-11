import React, { Component } from 'react';
import { View, Text, Image, FlatList } from 'react-native';


class ScreenOptionsInformation extends Component {
  constructor(props) {
    super(props);
    this.state = {
      net: props.route.params.net
    };
    this.DATA = [
      {title: "App-Name", value: global.appName},
      {title: "Version", value: global.appVersion},
      {title: "Build", value: global.appBuild},
      {title: "Geräte-ID", value: global.deviceID},
      {title: "Install-Datum", value: global.installTime.toString()},
      {title: "App-Autor", value: global.appAuthor},
      {title: "Verbindung", value: this.state.net.type.toUpperCase()},
      {title: "IP-Adresse", value: this.state.net.address},
     (this.state.net.type=="wifi")? {title: "SSID", value: this.state.net.details.ssid}:null,
     (this.state.net.type=="wifi")? {title: "BSSID", value: this.state.net.details.bssid}:null,
      {title: "Verbunden", value: (this.state.net.online)?"Ja":"Nein"},
      {title: "API-Status", value: this.state.net.status},
    ];
  }

  render() {
    return (
      <View style={{flex:1, padding:10, flexDirection: 'column', justifyContent: "flex-start", borderWidth:0}}>
        <View style={{flex:1, justifyContent: 'center', alignItems: 'center', borderWidth:0, maxHeight:200, marginBottom:30}}>
          <Image style={{maxWidth:200, maxHeight:200}} source={require('../../assets/icon.png')} resizeMode='contain' />
        </View>
        <View style={{flex:1,backgroundColor: "#ffffff" }}>

          <View style={{backgroundColor: "#ffffff", paddingTop:20, paddingBottom:20, paddingHorizontal:20, borderRadius:10}}>
            <View style={{backgroundColor: "#ffffff", padding: 10, borderRadius:20}}>
              
            <FlatList
                style={{flexGrow:0,}}
                data={this.DATA}
                keyExtractor={(item, index) => index.toString()}
                renderItem={(item, index) => {
                    return (
                        <>
                        <ListItem key={index} title={item.item.title} value={item.item.value} />
                        </>
                    );
                }}
            />

            </View>
          </View>
        </View>
      </View>
    );
  }
}
const ListItem = (props) =>{
  return(
    <>
      <View style={{backgroundColor: "#ffffff", padding: 10, flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 0.7, borderBottomColor: "#cccccc"}}>
        <Text style={{fontSize:16, color: "#666666"}}>{props.title}</Text>
        <Text style={{fontSize:16, color: "#666666"}}>{props.value}</Text>
      </View>
    </>
  )
}

export default ScreenOptionsInformation;
