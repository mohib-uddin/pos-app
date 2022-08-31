import React,{useState, useEffect,Fragment} from 'react';
import { Pressable, Text, View, FlatList, Alert, TouchableWithoutFeedback} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import EStyleSheet, { absoluteFill } from 'react-native-extended-stylesheet';
//import {areas, tables} from '../../datasets/datas';

const ScreenTables = (props) => {
    const openTables = props.parent.state.openTables;
    const offset_x = 220;
    const offset_y = 50;
    const areas = props.parent.state.areas;
    const tables = props.parent.state.tables;
    const setActive = (id) => {
      if(props.type == "view"){
        props.setActiveTable(id);
      }else{
        props.changeTable(id);
      }
    }
    const vision = props.view || "tables";
    const activeTables =[]; 
    openTables.map(function(d, idx){
      activeTables.push(d.name);
    });
    return (
    <>
    <View key={vision+"_OuterTableContainer"} style={{padding:10, flex:1, borderWidth:0, width:"100%", marginBottom:20,}}>
        {areas.map((area,index) => {
          return (
            <Fragment key={vision+index.toString()+"_Area_"+area.name+"_Fragment"}>
              <View key={vision+index.toString()+"_Area_"+area.name} style={[styles.area,{width: area.w, height: area.h, top:(area.y-offset_y), left:(area.x-offset_x)}]}>
                <Text style={[styles.areaText,{top:3, left:10}]}>{area.name}</Text>
              </View>
            </Fragment>
          );
        })
        }
        
        {
        tables.map((table,index) => {
          let classActive = {};
          let disabled = false;
          if(props.type == "view"){
            classActive = (activeTables.includes(table.name))? {backgroundColor: "#9C28B1", color:"#ffffff", fontWeight:"600", borderColor: "#78088D"}:{};
          }else{
              disabled = (activeTables.includes(table.name));
              classActive = (activeTables.includes(table.name))? {opacity:0.3}:{};
          }
          
          return (
            <Fragment key={vision+index.toString()+"_Table_"+table.name.substring(0, 4)+"_Fragment"} >
            { disabled &&
              <Pressable 
                key={vision+index.toString()+"_Table_"+table.name.substring(0, 4)}
                style={
                  [styles.table,
                    {
                      width: table.w, 
                      height: table.h, 
                      top:(table.y-offset_y), 
                      left:(table.x-offset_x), 
                      borderRadius: table.br, 
                    },
                    classActive
                  ]
                } >
                  <Text key={vision+index.toString()+"_Table_Text_"+table.name.substring(0, 4)} style={[styles.tableText,classActive]}>{table.name}</Text>
              </Pressable>

            }
            { !disabled &&
            <Pressable onPress={() => setActive(table.name)} 
              key={vision+index.toString()+"_Table_"+table.name.substring(0, 4)+"_clickable"}
              style={
                [styles.table,
                  {
                    width: table.w, 
                    height: table.h, 
                    top:(table.y-offset_y), 
                    left:(table.x-offset_x), 
                    borderRadius: table.br, 
                  },
                  classActive
                ]
              } >
                <Text key={vision+index.toString()+"_Table_Text_"+table.name.substring(0, 4)+"_clickable"} style={[styles.tableText,classActive]}>{table.name}</Text>
              </Pressable>
            }
           </Fragment>
          );
        })
        
        }
    </View>
    </>
    )
}


const styles = EStyleSheet.create({
    area: {
      position:"absolute", 
      zIndex:3, 
      borderWidth:1, 
      borderColor: "#9C28B1"
    },
    areaText:{
      fontSize: 12,
      color: "#999999",
      position: "absolute",
      zIndex: 4,
    },
    table:{
      width:50,
      height:50,
      borderRadius:5,
      backgroundColor: "#E3E3E3",
      borderWidth:1,
      borderColor: "#ACA6A6",
      position: "absolute",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 5,
    },
    tableText:{
      fontSize:16,
      color: "#9C28B1"
    }
});
EStyleSheet.build();

export default ScreenTables;