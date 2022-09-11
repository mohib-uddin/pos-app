import React, { Component, Fragment, useState, useEffect } from 'react';
import { View, Text, FlatList, Pressable, ScrollView, KeyboardAvoidingView, Alert } from 'react-native';
import {ActivityIndicator, TextInput, Button} from "react-native-paper";
import Icon from 'react-native-vector-icons/Ionicons';
import {DB} from "../../components/database";
import { stringMd5 } from 'react-native-quick-md5';


class ScreenOptionsSingleUser extends Component {
  constructor(props) {
    super(props);
    this.state = {
      user : this.props.route.params.item || null,
      users: this.props.route.params.users,
      name: null,
      username: null,
      password: null,
      password2: null,
      nameEditable:false,
      passwordEditable: false,
      password2Editable: false,
      usernameEditable: false,
      nameError: false,
      usernameError: false,
      passwordError: false,
      password2Error: false,
      showPassword2: false,
      passwordCompared: false
    };
    this.navigation = props.navigation;
    this.route = props.route;

    this.validatePassword = () =>{
      this.setState({passwordError: false});
      if(this.state.password.length != 4){
        this.setState({passwordError: true});
        this.setState({showPassword2: false});
        Alert.alert("Das Passwort muss exakt aus 4 Ziffern bestehen");
        return false;
      }
      let pass = stringMd5(this.state.password);
      const double = this.state.users.filter(item => item.password == pass);
      if(double.length == 0){
        this.setState({showPassword2:true})
        return true
      }
      this.setState({passwordError: true});
      Alert.alert("Diese Pin wird bereits verwendet.")
      return false;
    }
    this.comparePassword = () =>{
      if((this.state.password === this.state.password2)){
        this.setState({password2Error: false, passwordCompared:true});
        return true;
      }
      Alert.alert("Die Pins sind nicht identisch.");
      this.setState({password2Error: true});
    }
    this.saveData = () => {
      // check edit or create
      if(this.state.user?.id){
        if(this.state.name == null){
          this.setState({name: this.state.user.name});
        }
        if(this.state.username == null){
          this.setState({username: this.state.user.username});
        }
        if(this.state.password == null){
          this.setState({password: this.state.user.password});
        }else{
          this.setState({password: stringMd5(this.state.password)})
        }
        global.db.transaction((tx) => {
            tx.executeSql(
                `UPDATE users SET 
                  name="${this.state.name}",
                  password=${this.state.password},
                  username=${this.state.username},
                WHERE id=${this.state.user.id}`,
                [],
                (_, result) => {
                  Alert.alert("Benutzer gespeichert");
                  this.navigation.navigate("Benutzer")
                },
                (_, error) => {
                  console.log(error)
                },
            );
        });
      }else{
          global.db.transaction((tx) => {
              tx.executeSql(
                'INSERT INTO users ("name","password","username") VALUES (?,?,?)',
                [this.state.name,stringMd5(this.state.password),this.state.username],
                  (_, result) => {Alert.alert("Benutzer gespeichert");this.navigation.navigate("Benutzer")},
                  (_, error) => console.log(error),
              );
          });
      }
    }
  }

  componentDidMount() {
    this.db = DB;
    if(this.state.users === null){
      this.db.transaction((tx) => {
        tx.executeSql(
            'SELECT * FROM users',
            [],
            (_, result) => {
                var len = result.rows.length;
                if (len > 0) {
                    this.setState({users: result.rows._array});
                }  
            },
            (_, error) => console.log(error),
        );
    });
    }
  }

  render() {
    return (
        <Fragment>
          <View style={{padding:10}}>

          {this.state.user === null &&
            <View>
              <View style={{alignItems: "center"}}>
                <Text style={{fontSize:18, color: "#666666"}}>Legen Sie einen neuen Benutzer an.</Text>
                <Text style={{fontSize:13, color: "#666666"}}>Das vergebene Kennwort muss einmalig sein!</Text>
              </View>
              <KeyboardAvoidingView behavior='position'>
              <ScrollView style={{marginTop:20}}>
                <TextInput 
                  type="text" 
                  label="Vorname, Nachname" 
                  mode="outlined"
                  outlineColor="#666666"
                  activeOutlineColor="#666666"
                  editable={true}
                  error={this.state.nameError}
                  autoCorrect={false}
                  defaultValue={this.state.name}
                  enablesReturnKeyAutomatically={true}
                  onChangeText={value => this.setState({name: value})}
                  selectTextOnFocus={true}
                  textContentType={"name"}
                  style={{marginBottom:20}}
                />

                <TextInput 
                  type="text" 
                  label="Benutzername" 
                  mode="outlined"
                  outlineColor="#666666"
                  activeOutlineColor="#666666"
                  editable={true}
                  error={this.state.usernameError}
                  autoCorrect={false}
                  defaultValue={this.state.username}
                  enablesReturnKeyAutomatically={true}
                  onChangeText={value => this.setState({username: value})}
                  selectTextOnFocus={true}
                  textContentType={"name"}
                  style={{marginBottom:20}}
                />

                <TextInput 
                  type="text" 
                  label="Pin (4-stellig)"
                  mode="outlined"
                  value={this.state.password}
                  outlineColor="#666666"
                  activeOutlineColor="#666666"
                  editable={true}
                  error={this.state.passwordError}
                  autoCorrect={false}
                  defaultValue={""}
                  enablesReturnKeyAutomatically={true}
                  onChangeText={value => this.setState({password: value.replace(/[^0-9]/g, '')})}
                  onEndEditing={value => this.validatePassword()}
                  selectTextOnFocus={true}
                  textContentType={""}
                  secureTextEntry={true}
                  style={{marginBottom:20}}
                  maxLength={4}
                />

                {this.state.showPassword2 &&

                <TextInput 
                  type="text" 
                  label="Pin wiederholen"
                  mode="outlined"
                  value={this.state.password2}
                  outlineColor="#666666"
                  activeOutlineColor="#666666"
                  editable={true}
                  error={this.state.password2Error}
                  autoCorrect={false}
                  defaultValue={""}
                  enablesReturnKeyAutomatically={true}
                  onChangeText={value => this.setState({password2: value.replace(/[^0-9]/g, '')})}
                  onEndEditing={value => this.comparePassword()}
                  selectTextOnFocus={true}
                  textContentType={""}
                  secureTextEntry={true}
                  style={{marginBottom:20}}
                  maxLength={4}
                />
                
                }
              </ScrollView>
              </KeyboardAvoidingView>
            </View>
          }

          {this.state.user !== null &&
            <KeyboardAvoidingView behavior='position' keyboardVerticalOffset={10}>
            <ScrollView style={{marginTop:20}}>
             
              <TextInput 
                type="text" 
                label="Vorname, Nachname" 
                mode="outlined"
                outlineColor="#666666"
                activeOutlineColor="#666666"
                right={ !this.state.nameEditable && <TextInput.Icon icon={() => (<Icon name="pencil-sharp" size={30} color="#333333"/>)} onPress={() => this.setState({nameEditable:true})} />}
                editable={this.state.nameEditable}
                disabled={!this.state.nameEditable}
                error={this.state.nameError}
                autoCorrect={false}
                defaultValue={this.state.user.name}
                enablesReturnKeyAutomatically={true}
                onChangeText={value => this.setState({name: value})}
                selectTextOnFocus={true}
                textContentType={"name"}
                style={{marginBottom:20}}
              />

              <TextInput 
                type="text" 
                label="Benutzername" 
                mode="outlined"
                outlineColor="#666666"
                activeOutlineColor="#666666"
                right={ !this.state.usernameEditable && <TextInput.Icon icon={() => (<Icon name="pencil-sharp" size={30} color="#333333"/>)} onPress={() => this.setState({usernameEditable:true})} />}
                editable={this.state.usernameEditable}
                disabled={!this.state.usernameEditable}
                error={this.state.usernameError}
                autoCorrect={false}
                defaultValue={this.state.user.username}
                enablesReturnKeyAutomatically={true}
                onChangeText={value => this.setState({username: value})}
                selectTextOnFocus={true}
                textContentType={"name"}
                style={{marginBottom:20}}
              />

              <TextInput 
                type="text" 
                label="Pin (4-stellig)"
                mode="outlined"
                value={this.state.password ?? "0123"}
                outlineColor="#666666"
                activeOutlineColor="#666666"
                right={ !this.state.passwordEditable && <TextInput.Icon icon={() => (<Icon name="pencil-sharp" size={30} color="#333333"/>)} onPress={() => this.setState({passwordEditable:true})} />}
                editable={this.state.passwordEditable}
                disabled={!this.state.passwordEditable}
                error={this.state.passwordError}
                autoCorrect={false}
                defaultValue={"0123"}
                enablesReturnKeyAutomatically={true}
                onChangeText={value => this.setState({password: value.replace(/[^0-9]/g, '')})}
                onEndEditing={value => this.validatePassword()}
                selectTextOnFocus={true}
                textContentType={"password"}
                secureTextEntry={true}
                style={{marginBottom:20}}
                maxLength={4}
              />

              {this.state.showPassword2 &&

              <TextInput 
                type="text" 
                label="Pin wiederholen"
                mode="outlined"
                value={this.state.password2}
                outlineColor="#666666"
                activeOutlineColor="#666666"
                editable={true}
                error={this.state.password2Error}
                autoCorrect={false}
                defaultValue={""}
                enablesReturnKeyAutomatically={true}
                onChangeText={value => this.setState({password2: value.replace(/[^0-9]/g, '')})}
                onEndEditing={value => this.comparePassword()}
                selectTextOnFocus={true}
                textContentType={"password"}
                secureTextEntry={true}
                style={{marginBottom:20}}
                maxLength={4}
              />
              
              }
            </ScrollView>
            </KeyboardAvoidingView>
          }
          <View style={{alignItems: 'flex-end'}}>
            <Button icon={() => (<Icon name="ios-save-sharp" size={20} color="#ffffff" />)} mode="contained" buttonColor="#9C28B1" onPress={() => this.saveData()} disabled={
              ((this.state.nameError || this.state.usernameError || this.state.passwordError || this.state.password2Error) || (this.state.name == null && this.state.username == null && this.state.password == null) || (this.state.password != null && this.state.passwordCompared == false))} 
              >
              <Text>Speichern</Text>
            </Button>
          </View>
          </View>
        </Fragment>
    );
  }
}

export default ScreenOptionsSingleUser;
