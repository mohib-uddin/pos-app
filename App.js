import { createStackNavigator } from '@react-navigation/stack';
import {NavigationContainer, DefaultTheme} from '@react-navigation/native';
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
    return (
        <NavigationContainer theme={theme}>
            <Stack.Navigator screenOptions={{headerShown:false,animationEnabled: true}} initialRouteName="SplashScreen">
                <Stack.Screen name="SplashScreen" component={SplashScreen} options={{animationEnabled: true}} />
                <Stack.Screen name="Main" component={Main} options={{animationEnabled: true}}/>
                <Stack.Screen name="RegisterMain" component={RegisterMain} options={{animationEnabled: true,}}/>
            </Stack.Navigator>
        </NavigationContainer>
    );
}

export default App;