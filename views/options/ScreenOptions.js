import {Component} from 'react';
import {Pressable, View, SafeAreaView, Text} from 'react-native';
import { createDrawerNavigator,DrawerContentScrollView, DrawerItemList, DrawerItem} from '@react-navigation/drawer';
import Icon from 'react-native-vector-icons/Ionicons';
import ScreenOptionsInformation from "./ScreenOptionsInformation";
import ScreenOptionsUsers from "./ScreenOptionsUsers";
import ScreenOptionsSingleUser from "./ScreenOptionsSingleUser";
import ScreenOptionsDatabases from "./ScreenOptionsDatabases";

class ScreenOptions extends Component {
  constructor(props) {
    super(props);
    this.state = {
        route: null,
        target:null,
        net: props.route.params.net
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
                  headerStyle: {
                    height: 70, // Specify the height of your custom header
                  },
                  headerLeft: () =>{},
                  drawerStyle: {
                      backgroundColor: '#ffffff',
                      width: 240,
                  },
                  drawerActiveBackgroundColor: "#efefef", 
                  drawerInactiveBackgroundColor: "#fafafa", 
                  drawerInactiveTintColor: "#333333",
                  drawerActiveTintColor: "#c026d3",
                  animationEnabled: true,
                  animationTypeForReplace: "pop",
                  presentation: "card"

              }}  
              drawerContent={props => {
                  return (
                  <DrawerContentScrollView {...props}>
                      <DrawerItem label="Hauptmenü" onPress={() => this.navigation.navigate("Main")} icon={({ focused, color, size }) => <Icon color={color} size={size} name="chevron-back-sharp" style={{marginRight: -30}} /> }
                      style={{flex:0, borderWidth:0, }}
                      />
                      <DrawerItemList {...props} />
                  </DrawerContentScrollView>
                  )
              }}
            >

                <Drawer.Screen name="Informationen" component={ScreenOptionsInformation}  initialParams={{net:this.state.net}}/>

                <Drawer.Group>
                  <Drawer.Screen name="Benutzer" component={ScreenOptionsUsers} initialParams={{net:this.state.net}}
                    options={{
                        headerRight: () => <Pressable style={{marginRight:30}} onPress={() => this.navigation.navigate('BenutzerDetails',{item:null,users:null})}><Icon color="#c026d3" size={20} name="person-add-sharp" style={{borderWidth:0}} /></Pressable>,
                        unmountOnBlur: true
                  }}/>
                  <Drawer.Screen name="BenutzerDetails" component={ScreenOptionsSingleUser} options={({ route, navigation }) => ({
                    title: "Benutzer Details",
                    headerLeft: () => {return <Pressable onPress={() => navigation.navigate("Benutzer")} style={{marginLeft:10, flexDirection: "row", alignItems: "center", justifyContent: "center"}}><Icon color="#c026d3" size={20} name="chevron-back-sharp" style={{borderWidth:0}} /><Text style={{color:"#c026d3"}}>zurück</Text></Pressable>},
                    drawerLabel: () => null,
                    drawerIcon: () => null,
                    drawerItemStyle: {display:"none"},
                    unmountOnBlur: true
                  })} />
                </Drawer.Group> 

                <Drawer.Screen name="Datenbank" component={ScreenOptionsDatabases}  initialParams={{net:this.state.net}} options={{unmountOnBlur: true}}/>
                <Drawer.Screen name="Warenwirtschaft" component={ScreenOptionsInformation} initialParams={{net:this.state.net}}/>
                <Drawer.Screen name="Sonstiges" component={ScreenOptionsInformation} initialParams={{net:this.state.net}}/>
            </Drawer.Navigator>
        </View>
        
      </SafeAreaView>
    );
  }
}



export default ScreenOptions;
