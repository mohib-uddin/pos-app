import {useState, Fragment} from 'react';
import { StyleSheet, Text, View, SafeAreaView, FlatList, Image, Navigator, TouchableHighlight,TouchableOpacity, Alert, KeyboardAvoidingView, TouchableWithoutFeedback, Platform, Keyboard} from 'react-native';
import { tailwind } from '../../tailwind';
import Icon from 'react-native-vector-icons/FontAwesome';
import { Input } from 'react-native-elements';
import {useNavigation} from '@react-navigation/native';
import {Users} from '../../datasets/datas';
import { stringMd5 } from 'react-native-quick-md5';



export default function SplashScreen() {
    const [pin, setPin] = useState(null);
    const navigation = useNavigation();
    const evaluatePin = () =>{
      const checkPin = (arr, needle) => {
        const found = arr.some((el) => {
          if(el.password === needle){
            global.activeUser = el;
            return true;
          };
        })
        return found;
      };

      if(checkPin(Users,stringMd5(pin))){
        navigation.navigate('Main');
      }else if(checkPin(Users,pin)){
        global.activeUser.password = stringMd5(pin);
      }
      else{
        Alert.alert(
          "Authentication",
          "Die eingegebene PIN ist ungültig.",
          [
            { text: "OK" }
          ]
        );
      }
      setPin(null);
    }
  
    return (
      <Fragment>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={tailwind("flex min-h-full justify-center items-center")}>
            <View>
              <View style={tailwind("h-52 border-black")}>
                <Image style={tailwind("max-h-full")} source={require('../../assets/icon.png')} resizeMode="contain" />
              </View>
              <Text style={tailwind("text-3xl font-bold text-fuchsia-700 self-center")}>POS - Kassensystem</Text>
            </View>  
            
            <View style={tailwind('w-32 mt-10 text-fuchsia-700 self-center')} >
                <Input 
                  placeholder="PIN" 
                  leftIcon={{ type: 'font-awesome', name: 'user', color: "#a21caf" }} 
                  style={tailwind("pl-3 text-fuchsia-700 w-full")} 
                  secureTextEntry={true} 
                  autoFocus={true}
                  keyboardType="decimal-pad"
                  value={pin}
                  onChangeText={(value)=> setPin(value.replace(/[^0-9]/g, ''))}
                  onSubmitEditing={evaluatePin} 
                  maxLength={4}
                />
            </View>
          </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
      </Fragment>
    );
  }