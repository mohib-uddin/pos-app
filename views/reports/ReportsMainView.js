import {useState} from 'react';
import { Pressable, StyleSheet, Text, View, SafeAreaView, FlatList, Image, Navigator, TouchableHighlight,TouchableOpacity, Alert, KeyboardAvoidingView, TouchableWithoutFeedback, Platform} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import MI from 'react-native-vector-icons/MaterialCommunityIcons';
import FA from 'react-native-vector-icons/FontAwesome5';
import { LinearGradient } from 'expo-linear-gradient';
import EStyleSheet from 'react-native-extended-stylesheet';

const ReportsMainView = ({navigation}) => {
  return (
    <SafeAreaView style={{height: "100%", width: "100%"}}>
       <View style={[styles.containerTopNav,{flex:0}]}>
        <Pressable onPress={() => navigation.goBack()}
          style={styles.backBtn}>
          <Icon name="ios-chevron-back-sharp" size={20} color="rgba(162, 28, 175,1)" />
          <Text style={{fontSize:13,color:"#9C28B1", fontWeight:"600"}}>zurück</Text>
        </Pressable>
      </View>  
      <View style={{flex:1, width: "100%", padding:30, alignItems: 'center', justifyContent: 'center'}}>
        <View style={{flex: "1 1 auto", flexDirection: 'row', maxHeight: 300, height: 300, overflow: "hidden", justifyContent: "space-around", width: "100%",}}>
            <Pressable onPress={() => navigation.navigate('ReportsInvoiceArchiv')}>
              <LinearGradient
                colors={['#f0abfc', '#c026d3']}
                style={styles.bigBox1}
              >
                <Icon name="ios-documents-sharp" size={120} color="#701a75" />
                <Text style={{fontSize:36, color: "#701a75", fontWeight: "300"}}>Rechnungsarchiv</Text>
              </LinearGradient>
            </Pressable>
            <Pressable onPress={() => navigation.navigate('ReportsAnalytics')}>
              <LinearGradient
                colors={['#93c5fd', '#2563eb']}
                style={styles.bigBox2}
              >
                <Icon name="ios-stats-chart-sharp" size={120} color="#1e3a8a" />
                <Text style={{fontSize:36, color: "#1e3a8a", fontWeight: "300"}}>Statistik</Text>
              </LinearGradient>
            </Pressable>
        </View>
        <View style={{flex: "1 1 auto", flexDirection: 'row', marginTop:20, maxHeight: 300, height: 300, overflow: "hidden", justifyContent: "space-around", width: "100%",}}>
            <Pressable onPress={() => navigation.navigate('ReportsExportData')}>
              <LinearGradient
                colors={['#fcd34d', '#d97706']}
                style={styles.bigBox3}
              >
                <Icon name="ios-cloud-download-sharp" size={120} color="#78350f" />
                <Text style={{fontSize:36, color: "#78350f", fontWeight: "300"}}>Export</Text>
              </LinearGradient>
            </Pressable>
        </View>


      </View>
    </SafeAreaView>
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
        flexGrow: 1,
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
      borderColor: "#9C28B190",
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
      borderColor: "#1e3a8a90",
      borderRadius: 10,
      /*marginLeft: 50*/
    },
    bigBox3:{
      flex: 1,
      maxWidth: 300,
      width: 300,
      height: 300,
      Display: "flex",
      justifyContent: "center",
      alignItems: "center",
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: "#78350f90",
      borderRadius: 10,
      /*marginLeft: 50*/
    },
    
});
EStyleSheet.build();
export default ReportsMainView