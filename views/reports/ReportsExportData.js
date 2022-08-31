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

class ReportsExportData extends Component {
  constructor(props) {
    super(props);
    this.state = {
      
    };
    this.navigation = props.navigation;
  }

  componentDidMount() {
   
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
              <Text style={{fontSize:18, color:"#9C28B1", fontWeight:"600"}}>Export Buchungsdaten</Text>
            </View>
          </View>
          <View style={{paddingHorizontal:30,paddingVertical:10,flexDirection:"row"}}>
            <Text>Export Data</Text>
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
