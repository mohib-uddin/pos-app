import React, { Component, Fragment } from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import {ActivityIndicator} from "react-native-paper";
import Icon from 'react-native-vector-icons/Ionicons';
import {DB, deleteDatabase} from "../../components/database";


class ScreenOptionsUsers extends Component {
  constructor(props) {
    super(props);
    this.state = {
        loaded: false,
        users: []
    };
    // this.db = DB;
    this.navigation = props.navigation;
  }

    componentDidMount() {
        this.db = DB;
        this.db.transaction((tx) => {
            tx.executeSql(
                'SELECT * FROM users',
                [],
                (_, result) => {
                    var len = result.rows.length;
                    if (len > 0) {
                        this.setState({users: result.rows._array, loaded: true});
                    }  
                },
                (_, error) => console.log(error),
            );
        });
    }

  render() {
    
    return (
        <Fragment>
        {!this.state.loaded &&
            <View style={{flex:1, justifyContent: 'center', alignItems: 'center'}}>
                <ActivityIndicator animating={true} color="#a21caf" size={"large"} style={{marginTop:20}} />
                <Text style={{marginTop:20, fontSize:20, color: "#666666"}}>lade Benutzerdaten...</Text>
            </View>
        }    
        {this.state.loaded && 
                <View style={{flex:1, padding:10, flexDirection: 'column', justifyContent: "flex-start", borderWidth:0}}>
                    <View style={{flex:1,backgroundColor: "#ffffff" }}>
                    <View style={{backgroundColor: "#ffffff", paddingTop:20, paddingBottom:20, paddingHorizontal:20, borderRadius:10}}>
                        <View style={{backgroundColor: "#ffffff", padding: 10, borderRadius:20}}>
                            <FlatList
                                style={{flexGrow:0,}}
                                data={this.state.users}
                                keyExtractor={(item, index) => index.toString()}
                                renderItem={(item, index) => {
                                    return (
                                        <>
                                        <ListItem key={index} title={item.item.name} value={item.item.id} navigation={this.navigation} item={item.item} users={this.state.users} />
                                        </>
                                    );
                                }}
                            />
                        </View>
                    </View>
                    </View>
                </View>
        }
        </Fragment>
    );
  }
}
const ListItem = (props) =>{
  return(
    <>
      <Pressable onPress={() => props.navigation.navigate('BenutzerDetails',{uid:props.value,item:props.item,users:props.users})} style={{backgroundColor: "#ffffff", padding: 10, flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 0.7, borderBottomColor: "#cccccc"}}>
        <Text style={{fontSize:16, color: "#666666"}}>{props.title}</Text>
        <Icon color="#c026d3" size={20} name="chevron-forward-sharp" style={{borderWidth:0}} />
      </Pressable>
    </>
  )
}

export default ScreenOptionsUsers;
