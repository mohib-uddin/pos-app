import React, { Component } from 'react';
import { View, Text } from 'react-native';

class ContentMain extends Component {
  constructor(props) {
    super(props);
    this.state = {
    };
  }

  render() {
    return (
      <View style={{width: "100%", height: "100%",alignItems: 'center', justifyContent: 'center'}}>
        <Text style={{fontSize:24, color: "#666666"}}> Wähle eine Einstellung auf der linken Seite </Text>
      </View>
    );
  }
}

export default ContentMain;
