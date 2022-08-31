import {useState} from 'react';
import { Pressable, StyleSheet, Text, View, SafeAreaView, FlatList, Image, Navigator, TouchableHighlight,TouchableOpacity, Alert, KeyboardAvoidingView, TouchableWithoutFeedback, Platform} from 'react-native';
import { tailwind } from '../../tailwind';
import Icon from 'react-native-vector-icons/Ionicons';
import MI from 'react-native-vector-icons/MaterialCommunityIcons';
import FA from 'react-native-vector-icons/FontAwesome5';
import { Input } from 'react-native-elements';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import EStyleSheet from 'react-native-extended-stylesheet';
import { LinearGradient } from 'expo-linear-gradient';

const Main = ({navigation}) => {
  const [search, setSearch] = useState(null);
  const handleLogout = () => {
    Alert.alert(
      "Abmelden",
      "Willst du dich wirklich aus dem System ausloggen?",
      [
        {
          text: "Abbrechen",
          style: "cancel"
        },
        { text: "Ja", 
        onPress: () => {
          navigation.navigate('SplashScreen');
          global.activeUser = null;
      } }
      ]);
  }

  const searchItems = () => {
    Alert.alert(
      "Suchen",
      "Deine Suche nach XYZ",
      [
        { text: "Ja"}
      ]);
  }
  return (
    <SafeAreaView>
      <View style={styles.containerTopNav}>
        <Pressable onPress={handleLogout}
          style={styles.backBtn}>
          <Icon name="person-sharp" size={20} color="rgba(162, 28, 175,1)" />
          <Text style={tailwind("text-fuchsia-700 text-sm font-bold ml-3")}>{global.activeUser.name}</Text>
        </Pressable>
      </View>
      <View style={tailwind("flex-auto justify-center items-center h-full border-t border-gray-100")}>
        <View style={{width: 700, flex: 1, flexDirection: "column", justifyContent: "center", alignItems: "center"}}>
          <View style={{flex: "1 1 auto", flexDirection: 'row', maxHeight: 300, height: 300, overflow: "hidden", justifyContent: "space-between", width: "100%",}}>
            <Pressable onPress={() => navigation.navigate('RegisterMain')}>
              <LinearGradient
                colors={['#FFD6E7', '#EC3D9D']}
                style={styles.bigBox1}
              >
                <MI name="cash-register" size={120} color="#870056" />
                <Text style={{fontSize:36, color: "#870056", fontWeight: "300"}}>Kasse</Text>
              </LinearGradient>
            </Pressable>
            <Pressable onPress={() => navigation.navigate('Products_Main')}>
              <LinearGradient
                colors={['#ACF4E7', '#3DC7BD']}
                style={styles.bigBox2}
              >
                <Icon name="md-fast-food-sharp" size={120} color="#145B62" />
                <Text style={{fontSize:36, color: "#145B62", fontWeight: "300"}}>Artikel</Text>
              </LinearGradient>
            </Pressable>
          </View>

          <View style={{flex: "1 1 auto", flexDirection: 'row', maxHeight: 200, height: 200, overflow: "hidden", justifyContent: "space-between", width: "100%",marginTop: 30}}>
            <Pressable onPress={() => Alert.alert("Diese Funktion ist noch nicht verfügbar.")}>
              <LinearGradient
                colors={['#FEEEA7', '#FCB824']}
                style={styles.bigBox3}
              >
                <MI name="archive-check" size={80} color="#995400" />
                <Text style={{fontSize:20, color: "#995400", fontWeight: "300"}}>Lager</Text>
              </LinearGradient>
            </Pressable>
            <Pressable onPress={() => navigation.navigate('ReportsMainView')}>
              <LinearGradient
                colors={['#D3F7AE', '#6BCA23']}
                style={styles.bigBox4}
              >
                <MI name="finance" size={80} color="#246700" />
                <Text style={{fontSize:20, color: "#246700", fontWeight: "300"}}>Berichte</Text>
              </LinearGradient>
            </Pressable>

            <Pressable onPress={() => Alert.alert("Diese Funktion ist noch nicht verfügbar.")}>
              <LinearGradient
                colors={['#CDDDFF', '#4768F8']}
                style={styles.bigBox5}
              >
                <Icon name="cog-sharp" size={80} color="#09158F" />
                <Text style={{fontSize:20, color: "#09158F", fontWeight: "300"}}>Einstellungen</Text>
              </LinearGradient> 
            </Pressable>
          </View>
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
    flexGrow: 1
  },
  searchBtn:{
    Display: "flex",
    flexDirection: "column",
    padding: 5,
    marginLeft: 10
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
  bigBox3:{
    flex: 1,
    maxWidth: 200,
    width: 200,
    height: 200,
    Display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#99540060",
    borderRadius: 10,
  },
  bigBox4:{
    flex: 1,
    maxWidth: 200,
    width: 200,
    height: 200,
    Display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#24670060",
    borderRadius: 10,
  },
  bigBox5:{
    flex: 1,
    maxWidth: 200,
    width: 200,
    height: 200,
    Display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#09158F60",
    borderRadius: 10,
  },
});
EStyleSheet.build();
export default Main;