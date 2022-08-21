import {useEffect, useState} from 'react';
import {Pressable} from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import {NavigationContainer, DefaultTheme} from '@react-navigation/native';
import {useNetInfo} from "@react-native-community/netinfo";
import { Provider as PaperProvider, Snackbar, Badge} from 'react-native-paper';
import Icon from 'react-native-vector-icons/Ionicons';
import MI from 'react-native-vector-icons/MaterialCommunityIcons';
import FA from 'react-native-vector-icons/FontAwesome5';
import FI from 'react-native-vector-icons/Foundation';
import {useFonts} from 'expo-font';
import SplashScreen from './views/splash-screen/splashScreen';
import Main from './views/main/Main';
import RegisterMain from './views/register/Register';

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



const App = () => {
    const [loaded] = useFonts({

    });
    const netInfo = useNetInfo();
    const [visibileSnackbarNetwork, setVisibleSnackbarNetwork] = useState(false);
    useEffect(() => {
      setVisibleSnackbarNetwork(!(netInfo.isConnected && netInfo.isInternetReachable));
    },[netInfo]);
    
    return (
        <>
        <PaperProvider style={{flex: 1, width: "100%", height: "100%"}} >
                <Badge 
                    visible={!(netInfo.isConnected && netInfo.isInternetReachable)} 
                    size={35}
                    style={{backgroundColor: "#EC3D9D", color:"#ffffff", position: "absolute", left:"45%", top:10, zIndex:8}}
                    onPress={() => setVisibleSnackbarNetwork(!(netInfo.isConnected && netInfo.isInternetReachable))}
                ><Icon name="ios-cloud-offline-sharp" size={16} color="#ffffff" /></Badge>
            <NavigationContainer theme={theme}>
                <Stack.Navigator screenOptions={{headerShown:false,animationEnabled: true}} initialRouteName="SplashScreen">
                    <Stack.Screen name="SplashScreen" component={SplashScreen} options={{animationEnabled: true}} />
                    <Stack.Screen name="Main" component={Main} options={{animationEnabled: true}}/>
                    <Stack.Screen name="RegisterMain" component={RegisterMain} options={{animationEnabled: true,}}/>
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