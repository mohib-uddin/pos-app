import {useState, Component} from 'react';
import { Pressable, Text, View, SafeAreaView, Alert} from 'react-native';
import { Button } from 'react-native-paper';
import { createDrawerNavigator,DrawerContentScrollView, DrawerItemList, DrawerItem} from '@react-navigation/drawer';
import {NavigationContainer, DefaultTheme} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import MI from 'react-native-vector-icons/MaterialCommunityIcons';
import EStyleSheet from 'react-native-extended-stylesheet';
import ScreenOptionsInformation from "./ScreenOptionsInformation";

class ScreenOptions extends Component {
  constructor(props) {
    super(props);
    this.state = {
        route: null,
        target:null,
    };
    this.navigation = props.navigation;
    this.route = props.route;

  }
  render() {

    const Drawer = createDrawerNavigator();
    return (
      <SafeAreaView style={{flex:1,}}>
        <View style={{flex:1, flexDirection: "column", padding: 0}}>
            <Drawer.Navigator 
              initialRouteName="Informationen" 
              defaultStatus="open" 
              screenOptions={{
                  drawerType:"permanent",
                  headerShown:true,
                  headerLeft: () =>{},
                  drawerStyle: {
                      backgroundColor: '#ffffff',
                      width: 240,
                  },
                  drawerActiveBackgroundColor: "#efefef", 
                  drawerInactiveBackgroundColor: "#fafafa", 
                  drawerInactiveTintColor: "#333333",
                  drawerActiveTintColor: "#c026d3"
              }}  
              drawerContent={props => {
                  return (
                  <DrawerContentScrollView {...props}>
                      <DrawerItem label="zurück" onPress={() => this.navigation.navigate("Main")} icon={({ focused, color, size }) => <Icon color={color} size={size} name="chevron-back-sharp" style={{marginRight: -30}} /> }
                      style={{flex:0, borderWidth:0, }}
                      />
                      <DrawerItemList {...props} />
                  </DrawerContentScrollView>
                  )
              }}
            >

                <Drawer.Screen name="Informationen" component={ScreenOptionsInformation}  initialParams={{props:this.props}}
                    // options={{
                    //     //headerLeft: () => <View><Icon color="#c026d3" size={20} name="chevron-back-sharp" style={{borderWidth:1}} /></View>
                    // }}
                   
                    />
                <Drawer.Screen name="Benutzer" component={ScreenOptionsInformation}  initialParams={{props:this.props}}/>
                <Drawer.Screen name="Datenbank" component={ScreenOptionsInformation}  initialParams={{props:this.props}}/>
                <Drawer.Screen name="Warenwirtschaft" component={ScreenOptionsInformation}  initialParams={{props:this.props}}/>
                <Drawer.Screen name="Sonstiges" component={ScreenOptionsInformation}  initialParams={{props:this.props}}/>
            </Drawer.Navigator>
        </View>
        
      </SafeAreaView>
    );
  }
}



export default ScreenOptions;
