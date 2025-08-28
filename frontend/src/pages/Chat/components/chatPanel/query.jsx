import React from "react";
import '../styles.scss';

export default function Query({ data }) {
  // const avata = 'https://cdn-icons-png.flaticon.com/512/1055/1055441.png'
  const avata =  'https://w7.pngwing.com/pngs/178/595/png-transparent-user-profile-computer-icons-login-user-avatars-thumbnail.png'
  return (
    <li className="chat-item-left">
      <div className="chat-list-inner" style={{maxWidth: '90%'}}>
        <div className="chat-user-profile" style={{display: 'flex', alignItems: 'center'}}>
          <span className="avatar online avatar-md avatar-rounded">
            <img src={avata} alt="img" />
          </span>
        </div>
        <div className="me-3">
          {/* <span className="chatting-user-info">
            <span className="msg-sent-time">
              <span className="chat-read-mark align-middle d-inline-flex">
                <i className="ri-check-double-line"></i>
              </span>
              {data.time}
            </span>{" "}
            {data.nickName}
          </span> */}
          <div className="main-chat-msg" style={{marginLeft: 12}}>
            {data.query.map((item, index) => (
              <div key={`query_${index}`}>
                {/* <p className="mb-0">{item}</p>
                 */}
                <h5  style={{padding: '16px', marginBottom: 0}}>
                  {item}
                </h5>
              </div>
            ))}
          </div>
        </div>
        
      </div>
    </li>
  );
}
