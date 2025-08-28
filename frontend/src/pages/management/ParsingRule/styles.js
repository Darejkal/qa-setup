import { makeStyles } from '@mui/styles';
import { Theme } from '@mui/material/styles';

const useStyles = makeStyles((theme: Theme) => ({
  // flex
  alignItemsStart: {
    alignItems: 'self-start',
  },
  flexJustEnd: {
    display: 'flex',
    justifyContent: 'flex-end',
  },
  flex1: {
    flex: 1,
  },
  flex3: {
    flex: 3,
  },
  flexJustBetween: {
    display: 'flex',
    justifyContent: 'space-between',
  },
  flexJustStartAlignCenter: {
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  flexJustBetweenAlignCenter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  flexJustCenter: {
    display: 'flex',
    justifyContent: 'center',
  },
  flexItemCenter: {
    display: 'flex',
    alignItems: 'center',
  },
  flexJustItemCenter: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  displayFlex: {
    display: 'flex',
  },
  flexRow: {
    display: 'flex',
    flexDirection: 'row',
  },
  flexColum: {
    display: 'flex',
    flexDirection: 'column',
  },
  alignItemCenter: {
    display: 'flex',
    alignItems: 'center',
  },

  gap2: {
    gap: 2,
  },
  gap8: {
    gap: 8,
  },
  gap10: {
    gap: 10,
  },
  gap20: {
    gap: 20,
  },
  gap40: {
    gap: 40,
  },


  // width
  minWidth100: {
    minWidth: 100,
  },
  minWidth350: {
    minWidth: 350,
  },
  width50percent: {
    width: '50%',
  },
  width80percent: {
    width: '80%',
  },
  width100percent: {
    width: '100%',
  },
  minWidth500: {
    minWidth: 500,
  },
  minWidth100percent: {
    minWidth: '100%',
  },
  width100: {
    width: 100,
  },
  width200: {
    width: 200,
  },
  minWidth50: {
    width: 50,
  },
  width150: {
    width: 150,
  },
  height40: {
    height: 40,
  },
  borderColor: {
    border: '1px solid #999',
    borderRadius: 4,
  },
  // margin 
  margin0: {
    margin: 0,
  },
  marginTop4: {
    marginTop: 4,
  },
  marginTop8: {
    marginTop: 8,
  },
  marginTop20: {
    marginTop: 20,
  },
  marginTop25: {
    marginTop: 25,
  },
  marginBottom20: {
    marginBottom: 20,
  },
  marginBottom10: {
    marginBottom: 10,
  },
  marginTopBottom20: {
    marginTop: 20,
    marginBottom: 20,
  },
  marginY10: {
    marginTop: 10,
    marginBottom: 10,
  },
  marginRight2: {
    marginRight: 2,
  },
  marginLeft16: {
    marginLeft: 16,
  },
  margin12: {
    margin: 12,
  },
  marginBottom8: {
    marginBottom: 8,
  },
  padding4: {
    padding: 4,
  },
  padding16: {
    padding: 16,
  },
  padding12: {
    padding: 12,
  },
  paddingLeft120px: {
    paddingLeft: '120px',
  },
  coloRed: {
    color: 'red',
  },
  backgroundColorYellow: {
    backgroundColor: 'yellow',
  },

  overflowMaxHeight200: {
    overflowY: 'scroll',
    padding: 0,
    listStyleType: 'none',
    maxHeight: 200,
    display: 'flex',
    flexDirection: 'column',
  },
  overflowMaxHeight300: {
    overflowY: 'scroll',
    padding: 0,
    listStyleType: 'none',
    maxHeight: 300,
    display: 'flex',
    flexDirection: 'column',
  },
  cursorPointer: {
    cursor: 'pointer',
  },

  fixedFooter: {
    position: 'fixed',
    bottom: 0,
    right: 0,
    margin: 20,
  },
  fontSize20: {
    fontSize: '20px',
  },
  fontSize16: {
    fontSize: '16px',
  },
  fontSize13: {
    fontSize: '13px',
  },
  fontWeight550: {
    fontWeight: 550,
  },
}));
export default useStyles;
