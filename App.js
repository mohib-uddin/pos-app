import {useEffect, useState} from 'react';
import {Platform, Linking, StatusBar} from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import {NavigationContainer, DefaultTheme} from '@react-navigation/native';
import NetInfo, {useNetInfo} from "@react-native-community/netinfo";
import { Provider as PaperProvider, Snackbar, Badge} from 'react-native-paper';
import Icon from 'react-native-vector-icons/Ionicons';
import SplashScreen from './views/splash-screen/splashScreen';
import Main from './views/main/Main';
import RegisterMain from './views/register/Register';
import Products_Main from './views/products/Products_Main';
import ReportsMainView from './views/reports/ReportsMainView';
import ReportsInvoiceArchiv from './views/reports/ReportsInvoiceArchiv';
import ReportsAnalytics from './views/reports/ReportsAnalytics';
import ReportsInvoice from './views/reports/ReportsInvoice';
import ReportsExportData from './views/reports/ReportsExportData';
import ScreenOptions from './views/options/ScreenOptions';
import * as SQLite from "expo-sqlite";
import * as Application from 'expo-application';


const  openDatabase = (database) => {
  if (Platform.OS === "web") {
    return {
      transaction: () => {
        return {
          executeSql: () => {},
        };
      },
    };
  }
  
  const db = SQLite.openDatabase(database);
  return db;
}
global.db = openDatabase("KostbarPOS.db");

global.wait = async (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
}
const Stack = createStackNavigator();
const theme = {
    ...DefaultTheme,
    colors: {
        ...DefaultTheme.colors,
        background: '#ffffff'
        }
}
global.NumberKeyboard = (num) => {
    if(num == "" || num=="NaN"){
        num = "0,00";
    }
    if(num.toString().length < 1 && parseInt(num) < 1){
        num = "0,00";
    }else{
        num = (parseInt(num.replace(/[^0-9]/g, ''))/100).toFixed(2).replace(".",",");
    }
    return num;
}
global.shadeColor = (color, percent) => {

  var R = parseInt(color.substring(1,3),16);
  var G = parseInt(color.substring(3,5),16);
  var B = parseInt(color.substring(5,7),16);

  R = parseInt(R * (100 + percent) / 100);
  G = parseInt(G * (100 + percent) / 100);
  B = parseInt(B * (100 + percent) / 100);

  R = (R<255)?R:255;  
  G = (G<255)?G:255;  
  B = (B<255)?B:255;  

  var RR = ((R.toString(16).length==1)?"0"+R.toString(16):R.toString(16));
  var GG = ((G.toString(16).length==1)?"0"+G.toString(16):G.toString(16));
  var BB = ((B.toString(16).length==1)?"0"+B.toString(16):B.toString(16));

  return "#"+RR+GG+BB;
}
const baseColors = [
    {
      name: 'gray',
      shades: [
        { name: 100, hexCode: '#f7fafc', color:"#333333" },
        { name: 200, hexCode: '#edf2f7', color:"#333333" },
        { name: 300, hexCode: '#e2e8f0', color:"#333333" },
        { name: 400, hexCode: '#cbd5e0', color:"#333333" },
        { name: 500, hexCode: '#a0aec0', color:"#333333" },
        { name: 600, hexCode: '#718096', color:"#ffffff" },
        { name: 700, hexCode: '#4a5568', color:"#ffffff" },
        { name: 800, hexCode: '#2d3748', color:"#ffffff" },
        { name: 900, hexCode: '#1a202c', color:"#ffffff" }
      ]
    },
    {
      name: 'red',
      shades: [
        { name: 100, hexCode: '#fff5f5', color:"#333333" },
        { name: 200, hexCode: '#fed7d7', color:"#333333" },
        { name: 300, hexCode: '#feb2b2', color:"#333333" },
        { name: 400, hexCode: '#fc8181', color:"#333333" },
        { name: 500, hexCode: '#f56565', color:"#333333" },
        { name: 600, hexCode: '#e53e3e', color:"#ffffff" },
        { name: 700, hexCode: '#c53030', color:"#ffffff" },
        { name: 800, hexCode: '#9b2c2c', color:"#ffffff" },
        { name: 900, hexCode: '#742a2a', color:"#ffffff" }
      ]
    },
    {
      name: 'orange',
      shades: [
        { name: 100, hexCode: '#fffaf0', color:"#333333" },
        { name: 200, hexCode: '#feebc8', color:"#333333" },
        { name: 300, hexCode: '#fbd38d', color:"#333333" },
        { name: 400, hexCode: '#f6ad55', color:"#333333" },
        { name: 500, hexCode: '#ed8936', color:"#333333" },
        { name: 600, hexCode: '#dd6b20', color:"#ffffff" },
        { name: 700, hexCode: '#c05621', color:"#ffffff" },
        { name: 800, hexCode: '#9c4221', color:"#ffffff" },
        { name: 900, hexCode: '#7b341e', color:"#ffffff" }
      ]
    },
    {
      name: 'yellow',
      shades: [
        { name: 100, hexCode: '#fffff0', color:"#333333" },
        { name: 200, hexCode: '#fefcbf', color:"#333333" },
        { name: 300, hexCode: '#faf089', color:"#333333" },
        { name: 400, hexCode: '#f6e05e', color:"#333333" },
        { name: 500, hexCode: '#ecc94b', color:"#333333" },
        { name: 600, hexCode: '#d69e2e', color:"#ffffff" },
        { name: 700, hexCode: '#b7791f', color:"#ffffff" },
        { name: 800, hexCode: '#975a16', color:"#ffffff" },
        { name: 900, hexCode: '#744210', color:"#ffffff" }
      ]
    },
    {
      name: 'green',
      shades: [
        { name: 100, hexCode: '#f0fff4', color:"#333333" },
        { name: 200, hexCode: '#c6f6d5', color:"#333333" },
        { name: 300, hexCode: '#9ae6b4', color:"#333333" },
        { name: 400, hexCode: '#68d391', color:"#333333" },
        { name: 500, hexCode: '#48bb78', color:"#333333" },
        { name: 600, hexCode: '#38a169', color:"#ffffff" },
        { name: 700, hexCode: '#2f855a', color:"#ffffff" },
        { name: 800, hexCode: '#276749', color:"#ffffff" },
        { name: 900, hexCode: '#22543d', color:"#ffffff" }
      ]
    },
    {
      name: 'teal',
      shades: [
        { name: 100, hexCode: '#e6fffa', color:"#333333" },
        { name: 200, hexCode: '#b2f5ea', color:"#333333" },
        { name: 300, hexCode: '#81e6d9', color:"#333333" },
        { name: 400, hexCode: '#4fd1c5', color:"#333333" },
        { name: 500, hexCode: '#38b2ac', color:"#333333" },
        { name: 600, hexCode: '#319795', color:"#ffffff" },
        { name: 700, hexCode: '#2c7a7b', color:"#ffffff" },
        { name: 800, hexCode: '#285e61', color:"#ffffff" },
        { name: 900, hexCode: '#234e52', color:"#ffffff" }
      ]
    },
    {
      name: 'blue',
      shades: [
        { name: 100, hexCode: '#ebf8ff', color:"#333333" },
        { name: 200, hexCode: '#bee3f8', color:"#333333" },
        { name: 300, hexCode: '#90cdf4', color:"#333333" },
        { name: 400, hexCode: '#63b3ed', color:"#333333" },
        { name: 500, hexCode: '#4299e1', color:"#333333" },
        { name: 600, hexCode: '#3182ce', color:"#ffffff" },
        { name: 700, hexCode: '#2b6cb0', color:"#ffffff" },
        { name: 800, hexCode: '#2c5282', color:"#ffffff" },
        { name: 900, hexCode: '#2a4365', color:"#ffffff" }
      ]
    },
    {
      name: 'indigo',
      shades: [
        { name: 100, hexCode: '#ebf4ff', color:"#333333" },
        { name: 200, hexCode: '#c3dafe', color:"#333333" },
        { name: 300, hexCode: '#a3bffa', color:"#333333" },
        { name: 400, hexCode: '#7f9cf5', color:"#333333" },
        { name: 500, hexCode: '#667eea', color:"#333333" },
        { name: 600, hexCode: '#5a67d8', color:"#ffffff" },
        { name: 700, hexCode: '#4c51bf', color:"#ffffff" },
        { name: 800, hexCode: '#434190', color:"#ffffff" },
        { name: 900, hexCode: '#3c366b', color:"#ffffff" }
      ]
    },
    {
      name: 'purple',
      shades: [
        { name: 100, hexCode: '#faf5ff', color:"#333333" },
        { name: 200, hexCode: '#e9d8fd', color:"#333333" },
        { name: 300, hexCode: '#d6bcfa', color:"#333333" },
        { name: 400, hexCode: '#b794f4', color:"#333333" },
        { name: 500, hexCode: '#9f7aea', color:"#333333" },
        { name: 600, hexCode: '#805ad5', color:"#ffffff" },
        { name: 700, hexCode: '#6b46c1', color:"#ffffff" },
        { name: 800, hexCode: '#553c9a', color:"#ffffff" },
        { name: 900, hexCode: '#44337a', color:"#ffffff" }
      ]
    },
    {
      name: 'pink',
      shades: [
        { name: 100, hexCode: '#fff5f7', color:"#333333" },
        { name: 200, hexCode: '#fed7e2', color:"#333333" },
        { name: 300, hexCode: '#fbb6ce', color:"#333333" },
        { name: 400, hexCode: '#f687b3', color:"#333333" },
        { name: 500, hexCode: '#ed64a6', color:"#333333" },
        { name: 600, hexCode: '#d53f8c', color:"#ffffff" },
        { name: 700, hexCode: '#b83280', color:"#ffffff" },
        { name: 800, hexCode: '#97266d', color:"#ffffff" },
        { name: 900, hexCode: '#702459', color:"#ffffff" }
      ]
    }
  
  ];
global.BaseColors = [];
baseColors.forEach(color => { 
  color.shades.forEach(shade => {
    global.BaseColors = [...global.BaseColors,{label:(color.name+"-"+shade.name),value: shade.hexCode,color:shade.color}];
  });
});

(async () => {
  global.deviceID = await Application.getIosIdForVendorAsync();
  global.installTime = await Application.getInstallationTimeAsync();
  global.appName =  Application.applicationName;
  global.appVersion =  Application.nativeApplicationVersion;
  global.appBuild =  Application.nativeBuildVersion;
  global.appAuthor = "(c) 2022 KostBar - Mathias Schröter";
})();


const App = () => {
    const [net,setNet] = useState(true);
    const [visibileSnackbarNetwork, setVisibleSnackbarNetwork] = useState(false);
    const netInfo = useNetInfo();
    let unsubscribe = null;
    const serverURL = "https://kostbar-pos.de";
    global.net = {online:net};
    useEffect(() => {
      if(net && net != true){
        setVisibleSnackbarNetwork(!net.online);
        if(net.type === "none" && net.status === 200){
          NetInfo.refresh();
        }
      }
    },[net]);

    useEffect(() => {
      unsubscribe = NetInfo.addEventListener(state => {
        const online =  state.isConnected;
        const type =  state.type;
        const address = state.details.ipAddress; 
        const details = state.details;
        Linking.canOpenURL(serverURL).then(connection => {
          if (!connection) {
            setNet({online:false});
          } else {
            fetch(serverURL).then(res =>{
                global.net = {online: online, type: type, address: address, status: res.status, details: details};
                setNet(global.net);
            }).catch(reason =>  setNet({online:false}));
          }
        }).catch(reason => setNet({online:false}));
      });
      return () => {
        if (unsubscribe != null) unsubscribe()
      }
    },[])
    
    return (
        <>
        <PaperProvider style={{flex: 1, width: "100%", height: "100%"}} >
          <StatusBar
          animated={true}
          backgroundColor="#ffffff"
          barStyle={"default"}
          networkActivityIndicatorVisible={false}
          showHideTransition={"fade"}
          hidden={false} />
                <Badge 
                    visible={(net != true)?!(net.online):false} 
                    size={35}
                    style={{backgroundColor: "#EC3D9D", color:"#ffffff", position: "absolute", left:"45%", top:10, zIndex:8}}
                    onPress={() => setVisibleSnackbarNetwork(!(visibileSnackbarNetwork))}
                ><Icon name="ios-cloud-offline-sharp" size={16} color="#ffffff" /></Badge>
            <NavigationContainer theme={theme}>
                <Stack.Navigator id="AppMainNavigation" screenOptions={{headerShown:false,animationEnabled: true}} initialRouteName="SplashScreen">
                    <Stack.Screen name="SplashScreen" component={SplashScreen} initialParams={{}} options={{animationEnabled: true,unmountOnBlur: true}} />
                    <Stack.Screen name="Main" component={Main} options={{animationEnabled: true,gestureEnabled: false}}/>
                    <Stack.Screen name="RegisterMain" component={RegisterMain} options={{animationEnabled: true,gestureEnabled: false}}/>
                    <Stack.Screen name="Products_Main" component={Products_Main} options={{animationEnabled: true,}}/>
                    <Stack.Screen name="ReportsMainView" component={ReportsMainView} options={{animationEnabled: true,}}/>
                    <Stack.Screen name="ReportsInvoiceArchiv" component={ReportsInvoiceArchiv} options={{animationEnabled: true,}}/>
                    <Stack.Screen name="ReportsAnalytics" component={ReportsAnalytics} options={{animationEnabled: true,}}/>
                    <Stack.Screen name="ReportsInvoice" component={ReportsInvoice} options={{animationEnabled: true,}}/>
                    <Stack.Screen name="ReportsExportData" component={ReportsExportData} options={{animationEnabled: true,}}/>
                    <Stack.Screen name="ScreenOptions" component={ScreenOptions} initialParams={{net: net}} options={{animationEnabled: true,}}/>
                </Stack.Navigator>
            </NavigationContainer>
            <Snackbar
                visible={visibileSnackbarNetwork}
                action={{
                    label: 'X',
                    onPress: () => {
                        // Do something
                        setVisibleSnackbarNetwork(false);
                    }
                }}
                onDismiss= {() => {}}
                style={{backgroundColor: "#EC3D9D",}}
                >
                Keine Internetverbindung. Du arbeitest nur offline.
            </Snackbar>
        </PaperProvider>
        </>
    );
}

export default App;